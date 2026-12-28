/** Maestro en rectangles d'un pixel, coupé à la hauteur voulue : le même dessin que dans le jeu. */
import { DESSINS } from '../src/legacy/dessins.js';

const { lignes, palette } = DESSINS.maestro;

/** Buste, avec la baguette ; et la tête seule, pour les toutes petites tailles. */
export const BUSTE = { haut: 0, bas: 22 };
export const TETE = { haut: 0, bas: 10 };

/** @param {{ haut: number, bas: number }} cadre */
export function pixelsDeMaestro({ haut, bas }) {
    const pixels = lignes
        .slice(haut, bas)
        .flatMap((ligne, y) =>
            [...ligne].flatMap((lettre, x) =>
                lettre === '.' ? [] : [{ x, y, c: palette[lettre] }]
            )
        );
    const gauche = Math.min(...pixels.map(({ x }) => x));
    const droite = Math.max(...pixels.map(({ x }) => x)) + 1;
    return {
        largeur: droite - gauche,
        hauteur: bas - haut,
        pixels: pixels.map((pixel) => ({ ...pixel, x: pixel.x - gauche })),
    };
}
