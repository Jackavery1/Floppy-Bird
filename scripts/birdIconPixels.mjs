/** Riffbec, l'aile haute, en rectangles d'un pixel : le même dessin que dans le jeu. */
import { AILES, PALETTE_AILES, RIFFBEC } from '../src/legacy/dessinRiffbec.js';

export const BIRD_W = 28;
export const BIRD_H = RIFFBEC.lignes.length;

const toRects = (rows, palette, ox = 0, oy = 0) =>
    rows.flatMap((row, y) =>
        [...row].flatMap((letter, x) =>
            letter === '.' ? [] : [{ c: palette[letter], x: ox + x, y: oy + y, w: 1, h: 1 }]
        )
    );

export function getBirdPixelRects() {
    const { lignes, x, y } = AILES.milieu;
    return [...toRects(RIFFBEC.lignes, RIFFBEC.palette), ...toRects(lignes, PALETTE_AILES, x, y)];
}
