/** Le soir où on le trouve, l'oiseau caché traverse l'écran. */
import { GAME_CONFIG } from './config.js';
import { sceneTween } from './motion.js';
import { birdAnimKey, birdTextureKey } from './skins/index.js';
import { ensureBirdTexture } from './textures/index.js';
import { DEPTH } from './ui/shared/uiDepth.js';

const LOOK = 'classic';
const OFFSCREEN = 40;

/** @param {import('./sceneTypes.js').SceneContext} scene */
export function revealHiddenBird(scene) {
    ensureBirdTexture(scene, LOOK);
    const bird = scene.add.sprite(-OFFSCREEN, 44, birdTextureKey(LOOK), 1);
    bird.setScale(1.5).setDepth(DEPTH.ACHIEVEMENT_TOAST);
    bird.play({ key: birdAnimKey(LOOK), repeat: -1 });
    sceneTween(scene, {
        targets: bird,
        x: GAME_CONFIG.width + OFFSCREEN,
        duration: 3200,
        onComplete: () => bird.destroy(),
    });
}
