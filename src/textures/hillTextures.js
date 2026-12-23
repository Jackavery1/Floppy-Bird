import { GAME_CONFIG } from '../config.js';
import { getBackgroundPeriod } from './backgroundTextures.js';

export const HILLS_FAR_H = 72;
export const HILLS_NEAR_H = 96;
const TILE_W = GAME_CONFIG.width;

/** @param {'day'|'night'} period */
export function landPalette(period) {
    return period === 'day'
        ? { hill: 0x8a6fa8, tent: 0xa98cc4, crowd: 0x4a3566, screen: 0xffe9a8 }
        : { hill: 0x2e2a4a, tent: 0x3e3760, crowd: 0x17122a, screen: 0xffd45a };
}

/** Au loin : des collines, les chapiteaux du festival et deux tours de projecteurs. */
function drawFestival(g, { hill, tent, screen }) {
    g.fillStyle(hill, 1);
    for (const [cx, rx, ry] of [
        [36, 52, 26],
        [128, 44, 20],
        [220, 58, 28],
        [300, 48, 22],
    ])
        g.fillEllipse(cx, HILLS_FAR_H, rx * 2, ry * 2);
    g.fillStyle(tent, 1);
    for (const [x, w, h] of [
        [66, 40, 30],
        [168, 52, 38],
    ]) {
        const top = HILLS_FAR_H - h;
        g.fillTriangle(x, HILLS_FAR_H - 12, x + w, HILLS_FAR_H - 12, x + w / 2, top);
        g.fillRect(x + 4, HILLS_FAR_H - 12, w - 8, 12);
        g.fillRect(x + w / 2 - 1, top - 7, 2, 8);
        g.fillRect(x + w / 2 + 1, top - 7, 6, 4);
    }
    for (const x of [124, 252]) {
        g.fillStyle(tent, 1);
        g.fillRect(x, 6, 3, HILLS_FAR_H - 6);
        g.fillRect(x + 9, 6, 3, HILLS_FAR_H - 6);
        for (let y = 14; y < HILLS_FAR_H; y += 10) g.fillRect(x, y, 12, 2);
        g.fillStyle(screen, 1);
        g.fillRect(x - 3, 2, 7, 5);
        g.fillRect(x + 8, 2, 7, 5);
    }
}

/** Devant : la foule, bras levés. Le motif se raccorde tous les `TILE_W`. */
function drawCrowd(g, { crowd }) {
    g.fillStyle(crowd, 1);
    const base = HILLS_NEAR_H - 26;
    const step = 18;
    for (let i = 0; i * step < TILE_W; i++) {
        const x = i * step;
        const y = base + ((i * 7) % 9);
        g.fillCircle(x + 9, y, 6);
        g.fillRect(x + 1, y + 5, 16, HILLS_NEAR_H);
        if (i % 3 === 1) {
            g.fillRect(x + 1, y - 15, 3, 24);
            g.fillRect(x + 14, y - 13, 3, 22);
        } else if (i % 3 === 2) {
            // Le signe des cornes.
            g.fillRect(x + 13, y - 14, 4, 22);
            g.fillRect(x + 11, y - 19, 2, 7);
            g.fillRect(x + 17, y - 19, 2, 7);
        }
    }
    g.fillRect(0, HILLS_NEAR_H - 12, TILE_W, 12);
}

/** @param {import('phaser').Scene} scene */
export function createHillTextures(scene) {
    const palette = landPalette(getBackgroundPeriod());
    for (const [key, height, draw] of [
        ['hills_far', HILLS_FAR_H, drawFestival],
        ['hills_near', HILLS_NEAR_H, drawCrowd],
    ]) {
        if (scene.textures.exists(key)) scene.textures.remove(key);
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        draw(g, palette);
        g.generateTexture(key, TILE_W, height);
        g.destroy();
    }
}
