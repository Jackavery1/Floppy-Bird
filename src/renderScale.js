import { GAME_CONFIG } from './config.js';
import { STORAGE_KEYS } from './storageKeys.js';

const MAX_RENDER_SCALE = 3;
const PHONE_MAX_SHORT_SIDE = 520;

/**
 * Facteur entier de rendu : le monde reste en 288×512, le canvas est dessiné plus grand
 * pour que les textes restent nets sur les écrans denses.
 * @param {{ innerWidth?: number, innerHeight?: number, devicePixelRatio?: number } | undefined} win
 */
export function computeRenderScale(win = typeof window === 'undefined' ? undefined : window) {
    if (!win?.innerWidth || !win.innerHeight) return 1;
    let { innerWidth: width, innerHeight: height } = win;
    // Téléphone chargé en paysage : on prévoit la taille en portrait, où le jeu se joue.
    if (width > height && height <= PHONE_MAX_SHORT_SIDE) [width, height] = [height, width];
    const cssHeight = Math.min(height, (width * GAME_CONFIG.height) / GAME_CONFIG.width);
    const needed = Math.ceil((cssHeight * (win.devicePixelRatio || 1)) / GAME_CONFIG.height - 0.1);
    return Math.min(MAX_RENDER_SCALE, Math.max(1, needed));
}

/** Sans carte graphique, démarrer à ×3 fige les premières secondes. */
const SOFTWARE_MAX_SCALE = 2;
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const REMEMBER_MS = 7 * 24 * 3600 * 1000;

/** Vrai si le navigateur dessine avec le processeur. */
export function hasSoftwareRenderer(doc = globalThis.document) {
    try {
        const gl = doc.createElement('canvas').getContext('webgl');
        if (!gl) return true;
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return SOFTWARE_RENDERER.test(name);
    } catch {
        return false;
    }
}

/** Retient une résolution réduite une semaine : la lenteur peut venir d'une batterie faible. */
export function rememberRenderScale(scale, now = Date.now()) {
    try {
        localStorage.setItem(STORAGE_KEYS.renderScale, `${scale}:${now + REMEMBER_MS}`);
    } catch {
        /* stockage indisponible : la mesure sera refaite à la prochaine visite */
    }
}

export function loadRememberedScale(now = Date.now()) {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.renderScale) ?? '';
        const [, scale, until] = /^([1-3]):(\d+)$/.exec(saved) ?? [];
        return scale && now < Number(until) ? Number(scale) : MAX_RENDER_SCALE;
    } catch {
        return MAX_RENDER_SCALE;
    }
}

function initialRenderScale() {
    const scale = Math.min(computeRenderScale(), loadRememberedScale());
    return scale > SOFTWARE_MAX_SCALE && hasSoftwareRenderer() ? SOFTWARE_MAX_SCALE : scale;
}

let renderScale = null;

export function getRenderScale() {
    renderScale ??= initialRenderScale();
    return renderScale;
}

/** Cadre la caméra sur le monde 288×512 et rend les textes à la résolution du canvas. */
export function applyRenderScale(scene, scale = getRenderScale()) {
    if (scale === 1) return;
    frameWorld(scene, scale);
    const addText = scene.add.text;
    scene.add.text = function (x, y, text, style) {
        return addText.call(this, x, y, text, { resolution: renderScale ?? scale, ...style });
    };
}

function frameWorld(scene, scale) {
    scene.cameras.main.setZoom(scale).centerOn(GAME_CONFIG.centerX, GAME_CONFIG.centerY);
}

/** @param {any[]} objects */
function setTextResolution(objects, scale) {
    for (const object of objects) {
        object.setResolution?.(scale);
        if (Array.isArray(object.list)) setTextResolution(object.list, scale);
    }
}

/**
 * Change la résolution en cours de route ; l'appelant recale ensuite la taille CSS du canvas.
 * @param {import('phaser').Game} game @param {number} scale
 */
export function changeRenderScale(game, scale) {
    renderScale = scale;
    game.scale.resize(GAME_CONFIG.width * scale, GAME_CONFIG.height * scale);
    const scene = game.scene.getScene('GameScene');
    frameWorld(scene, scale);
    setTextResolution(scene.children.list, scale);
}
