import { GAME_CONFIG } from './config.js';
import { getBackgroundPeriod } from './backgroundPeriod.js';
import { sceneTween } from './motion.js';
import { DEPTH } from './ui/shared/uiDepth.js';
import { ensureSkyTexture, skyTopColor } from './textures/backgroundTextures.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */
/** @typedef {'day' | 'dusk' | 'night' | 'aurora'} SkyThemeId */

/** Le décor change tous les N points. */
export const SKY_CHANGE_EVERY = 15;
const FADE_MS = 900;

/** Ordre de défilement ; la partie commence sur le ciel de l'heure locale. */
export const SKY_CYCLE = Object.freeze(['day', 'dusk', 'night', 'aurora']);

/** Teintes du décor (la teinte multiplie la couleur d'origine). */
const TINTS = Object.freeze({
    day: { cloud: 0xffffff, cloudAlpha: 0.94, land: 0xffffff, celestial: 'sun', light: 0xffffff },
    dusk: { cloud: 0xffc9a8, cloudAlpha: 0.85, land: 0xd9a08c, celestial: 'sun', light: 0xffab91 },
    night: {
        cloud: 0xb0bec5,
        cloudAlpha: 0.62,
        land: 0x6f8a9c,
        celestial: 'moon',
        light: 0xffffff,
    },
    aurora: {
        cloud: 0x9fe8d0,
        cloudAlpha: 0.4,
        land: 0x5f9a92,
        celestial: 'moon',
        light: 0xd0fff0,
    },
});

/** @param {number} score @param {SkyThemeId} [start] @returns {SkyThemeId} */
export function skyThemeForScore(score, start = getBackgroundPeriod()) {
    const steps = Math.floor(score / SKY_CHANGE_EVERY);
    return SKY_CYCLE[(SKY_CYCLE.indexOf(start) + steps) % SKY_CYCLE.length];
}

/** Les textures de nuit sont déjà sombres : pas de teinte quand on démarre la nuit. */
function landTint(theme) {
    return theme === getBackgroundPeriod() ? 0xffffff : TINTS[theme].land;
}

/** @param {SceneContext} scene @param {SkyThemeId} theme */
function paintDecor(scene, theme) {
    const tints = TINTS[theme];
    for (const cloud of scene._clouds ?? []) {
        cloud.setTint(tints.cloud);
        cloud.setAlpha(tints.cloudAlpha);
    }
    const land = landTint(theme);
    scene._hills?.far.setTint(land);
    scene._hills?.near.setTint(land);
    scene._groundSprite?.setTint(land);
    scene._celestial?.setTexture(tints.celestial);
    scene._celestial?.setTint(tints.light);
    if (typeof document !== 'undefined' && document.documentElement?.dataset) {
        document.documentElement.dataset.sky = theme;
    }
}

/** @param {SceneContext} scene @param {SkyThemeId} theme @param {{ animate?: boolean }} [opts] */
export function applySkyTheme(scene, theme, { animate = false } = {}) {
    const sky = scene._sky;
    if (!sky || scene._skyTheme === theme) return;
    scene._skyTheme = theme;
    scene._skyFade?.destroy();
    scene._skyFade = null;
    const key = ensureSkyTexture(scene, theme);
    paintDecor(scene, theme);
    scene._skyMargin
        ?.setTexture(key)
        .setDisplaySize(scene._skyMargin.displayWidth, GAME_CONFIG.height);
    scene.cameras?.main?.setBackgroundColor?.(skyTopColor(theme));
    if (!animate) {
        sky.setTexture(key);
        return;
    }
    const fade = scene.add.sprite(GAME_CONFIG.centerX, GAME_CONFIG.centerY, key);
    fade.setDepth(DEPTH.WORLD_BG).setAlpha(0);
    scene._skyFade = fade;
    sceneTween(scene, {
        targets: fade,
        alpha: 1,
        duration: FADE_MS,
        onComplete: () => {
            if (scene._skyFade !== fade) return;
            sky.setTexture(key);
            fade.destroy();
            scene._skyFade = null;
        },
    });
}

/** @param {SceneContext} scene */
export function resetSky(scene) {
    applySkyTheme(scene, getBackgroundPeriod());
}

/** @param {SceneContext} scene @param {number} score */
export function updateSkyForScore(scene, score) {
    applySkyTheme(scene, skyThemeForScore(score), { animate: true });
}
