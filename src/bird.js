import { GAME_CONFIG } from './config.js';
import { BIRD_COLLISION_INSET } from './ui/shared/uiPhaserComponents.js';
import { resolveLook } from './hiddenBird.js';
import { birdAnimKey, birdTextureKey } from './skins/index.js';
import { loadSelectedSkin } from './metaStorage.js';
import { DEPTH } from './ui/shared/uiDepth.js';
import { birdSpriteScale } from './textures/birdTextures.js';
import { ensureBirdTexture } from './textures/index.js';

export class Bird {
    constructor(scene, x, y, skinId = loadSelectedSkin()) {
        this.scene = scene;
        const cfg = GAME_CONFIG.bird;

        this.x = x;
        this.y = y;
        this.width = cfg.width;
        this.height = cfg.height;
        this._look = resolveLook(skinId);

        this.velocityY = 0;
        this.gravity = cfg.gravity;
        this.jumpPower = cfg.jumpPower;
        this.maxFallSpeed = cfg.maxFallSpeed;

        ensureBirdTexture(scene, this._look);
        this.sprite = scene.add.sprite(x, y, birdTextureKey(this._look), 1);
        this.sprite.setScale(birdSpriteScale(this.width, this._look));
        this.sprite.setDepth(DEPTH.BIRD);
    }

    applyDifficulty(diffConfig) {
        this.gravity = diffConfig.gravity;
        this.jumpPower = diffConfig.jumpPower;
        this.maxFallSpeed = diffConfig.maxFallSpeed;
    }

    update(step = 1) {
        this.applyFall(step, 'live');
    }

    /** Gravité + déplacement ; rotation « live » (vol) ou « death » (chute game over). */
    applyFall(step, rotation = 'live') {
        this.velocityY = Math.min(this.velocityY + this.gravity * step, this.maxFallSpeed);
        this.y += this.velocityY * step;
        this.sprite.setPosition(this.x, this.y);
        if (rotation === 'live') {
            const angle = Math.min(Math.max(this.velocityY * 3, -30), 60);
            this.sprite.setRotation((angle * Math.PI) / 180);
        } else {
            this.sprite.setRotation(Math.PI / 2.2);
        }
    }

    jump() {
        this.velocityY = this.jumpPower;
        this.sprite.play(birdAnimKey(this._look), true);
    }

    setSkin(skinId) {
        this._look = resolveLook(skinId);
        ensureBirdTexture(this.scene, this._look);
        this.sprite.setTexture(birdTextureKey(this._look), 1);
        this.sprite.setScale(birdSpriteScale(this.width, this._look));
        this.sprite.stop();
        this.sprite.setFrame(1);
    }

    getSpriteBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height,
        };
    }

    getBounds() {
        const { x: mx, y: my } = BIRD_COLLISION_INSET;
        return {
            x: this.x - this.width / 2 + mx,
            y: this.y - this.height / 2 + my,
            width: this.width - mx * 2,
            height: this.height - my * 2,
        };
    }

    isOutOfBounds() {
        return this.y - this.height / 2 < 0;
    }

    isHittingGround() {
        return this.y + this.height / 2 >= GAME_CONFIG.groundY;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.velocityY = 0;
        this.sprite.stop();
        this.sprite.setFrame(1);
        this.sprite.setRotation(0);
        this.sprite.setPosition(x, y);
        this.sprite.setAlpha(1);
    }

    destroy() {
        this.sprite.destroy();
    }
}
