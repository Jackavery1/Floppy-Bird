import { GAME_CONFIG } from './config.js';
import { shouldAnimateBackground, shouldScrollGround } from './gameState.js';
import {
    GROUND_BLADE_H,
    GROUND_DIRT_COLOR,
    GROUND_TILE_H,
    getBackgroundPeriod,
    HILLS_FAR_H,
    HILLS_NEAR_H,
} from './textures/index.js';
import { createCelestialSprite } from './textures/celestialTextures.js';
import { DEPTH } from './ui/shared/uiDepth.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

const MENU_HILL_SPEED = 0.22;
/** Décor prolongé hors de l'écran : la secousse de mort ne montre plus de bord vide. */
const DECOR_MARGIN = 16;
const DECOR_WIDTH = GAME_CONFIG.width + 2 * DECOR_MARGIN;

/** @param {SceneContext} scene */
export function initClouds(scene) {
    const isNight = getBackgroundPeriod() === 'night';
    const clouds = [];
    for (let i = 0; i < 5; i++) {
        const x = (i / 5) * GAME_CONFIG.width + Math.random() * 60;
        const y = 60 + Math.random() * 160;
        const cloud = scene.add.sprite(x, y, 'cloud');
        cloud.setDepth(DEPTH.CLOUDS);
        cloud.setAlpha(isNight ? 0.62 : 0.94);
        cloud.setTint(isNight ? 0xb0bec5 : 0xffffff);
        cloud._speed = 0.3 + Math.random() * 0.2;
        clouds.push(cloud);
    }
    return clouds;
}

/** @param {number} [step] pas de temps (1 = 60 img/s) */
export function updateClouds(clouds, step = 1) {
    for (const cloud of clouds) {
        cloud.x -= cloud._speed * step;
        if (cloud.x < -96) {
            cloud.x = GAME_CONFIG.width + 96;
            cloud.y = 60 + Math.random() * 160;
        }
    }
}

/** @param {SceneContext} scene */
export function initCelestial(scene) {
    const sprite = createCelestialSprite(scene);
    sprite.setDepth(DEPTH.CELESTIAL);
    return sprite;
}

/** @param {SceneContext} scene */
export function createHills(scene) {
    const groundTop = GAME_CONFIG.groundY - GROUND_BLADE_H;
    const cx = GAME_CONFIG.centerX;

    const far = scene.add.tileSprite(cx, groundTop - 10, DECOR_WIDTH, HILLS_FAR_H, 'hills_far');
    far.setOrigin(0.5, 1);
    far.setDepth(DEPTH.HILLS_FAR);

    const near = scene.add.tileSprite(cx, groundTop, DECOR_WIDTH, HILLS_NEAR_H, 'hills_near');
    near.setOrigin(0.5, 1);
    near.setDepth(DEPTH.HILLS_NEAR);

    far.tilePositionX = -DECOR_MARGIN;
    near.tilePositionX = -DECOR_MARGIN;

    return { far, near };
}

/**
 * @param {string} state
 * @param {{ far: import('phaser').GameObjects.TileSprite, near: import('phaser').GameObjects.TileSprite } | null} hills
 * @param {number} pipeSpeed
 * @param {number} [step]
 */
export function updateHills(state, hills, pipeSpeed, step = 1) {
    if (!shouldAnimateBackground(state) || !hills) return;
    const scroll = shouldScrollGround(state) ? pipeSpeed : MENU_HILL_SPEED;
    hills.far.tilePositionX += scroll * 0.18 * step;
    hills.near.tilePositionX += scroll * 0.42 * step;
}

/**
 * Ciel étiré derrière le vrai ciel : seules ses marges dépassent, dans les mêmes bandes.
 * Sous le sol, de la terre.
 * @param {SceneContext} scene
 */
export function createDecorMargins(scene) {
    const { centerX, centerY, height } = GAME_CONFIG;
    const sky = scene.add.sprite(centerX, centerY, 'background');
    sky.setDisplaySize(DECOR_WIDTH, height);
    sky.setDepth(DEPTH.WORLD_BG - 1);
    const soil = scene.add.rectangle(
        centerX,
        height + DECOR_MARGIN / 2,
        DECOR_WIDTH,
        DECOR_MARGIN,
        GROUND_DIRT_COLOR
    );
    soil.setDepth(DEPTH.GROUND);
    return sky;
}

/** @param {SceneContext} scene */
export function createGround(scene) {
    const gY = GAME_CONFIG.groundY;
    const centerY = gY - GROUND_BLADE_H + GROUND_TILE_H / 2;
    const groundSprite = scene.add.tileSprite(
        GAME_CONFIG.centerX,
        centerY,
        DECOR_WIDTH,
        GROUND_TILE_H,
        'ground'
    );
    groundSprite.setDepth(DEPTH.GROUND);
    groundSprite.tilePositionX = -DECOR_MARGIN;
    return groundSprite;
}

export function updateGround(state, groundSprite, pipeSpeed, step = 1) {
    if (shouldScrollGround(state) && groundSprite) {
        groundSprite.tilePositionX += pipeSpeed * step;
    }
}
