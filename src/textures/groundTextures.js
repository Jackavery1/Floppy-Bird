import { getBackgroundPeriod } from '../backgroundPeriod.js';
import { GAME_CONFIG } from '../config.js';
import { landPalette } from './hillTextures.js';

/** Rampe de la scène : elle dépasse au-dessus du bord, le plancher commence dessous. */
export const GROUND_BLADE_H = 10;
const FLOOR_H = 20;
const SHADOW_H = 6;
export const GROUND_DIRT_COLOR = 0x2a1720;
export const GROUND_TILE_H = GROUND_BLADE_H + FLOOR_H + SHADOW_H;

const EDGE = 0xffc93c;
const EDGE_DARK = 0xb87a14;
const PLANK = 0x7a4a34;
const PLANK_LIGHT = 0x935c40;
const PLANK_DARK = 0x57321f;
const PLANK_W = 32;

/** Le plancher d'une scène en plein air, et ses projecteurs de rampe. */
export function createGroundTexture(scene) {
    const W = GAME_CONFIG.width;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const rect = (color, x, y, w, h) => {
        g.fillStyle(color, 1);
        g.fillRect(x, y, w, h);
    };

    // La foule continue derrière les projecteurs.
    rect(landPalette(getBackgroundPeriod()).crowd, 0, 0, W, GROUND_BLADE_H);
    rect(PLANK, 0, GROUND_BLADE_H, W, FLOOR_H);
    rect(PLANK_LIGHT, 0, GROUND_BLADE_H + 5, W, 2);
    rect(PLANK_DARK, 0, GROUND_BLADE_H + 13, W, 1);
    for (let x = 0; x < W; x += PLANK_W) {
        rect(PLANK_DARK, x, GROUND_BLADE_H + 5, 1, 8);
        rect(PLANK_DARK, x + PLANK_W / 2, GROUND_BLADE_H + 14, 1, 6);
        rect(PLANK_DARK, x + 4, GROUND_BLADE_H + 9, 2, 2);
    }
    rect(EDGE, 0, GROUND_BLADE_H, W, 3);
    rect(EDGE_DARK, 0, GROUND_BLADE_H + 3, W, 2);
    rect(GROUND_DIRT_COLOR, 0, GROUND_BLADE_H + FLOOR_H, W, SHADOW_H);

    // Projecteurs de rampe, posés tous les 48 px : la texture reste raccordable.
    const gels = [0xff4d6d, 0x5ff2ff, 0xffd45a];
    for (let i = 0; i * 48 < W; i++) {
        const x = 16 + i * 48;
        rect(0x120a18, x, GROUND_BLADE_H - 7, 12, 7);
        rect(gels[i % gels.length], x + 2, GROUND_BLADE_H - 9, 8, 3);
    }

    g.generateTexture('ground', W, GROUND_TILE_H);
    g.destroy();
}
