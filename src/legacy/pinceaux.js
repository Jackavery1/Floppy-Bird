/** Outils de dessin en pixels, communs aux décors, obstacles et personnages. */
import { GAME_CONFIG } from '../config.js';

export const { width: L, height: H } = GAME_CONFIG;

/** Suite pseudo-aléatoire fixe : le décor est le même à chaque visite. */
export function semer(graine) {
    let etat = graine;
    return (min, max) => {
        etat = (etat * 16807) % 2147483647;
        return min + Math.floor((etat / 2147483647) * (max - min + 1));
    };
}

/** @param {any} scene @param {string} cle @param {(c: CanvasRenderingContext2D) => void} dessiner */
export function creer(scene, cle, largeur, hauteur, dessiner) {
    if (scene.textures.exists(cle)) return;
    const texture = scene.textures.createCanvas(cle, largeur, hauteur);
    dessiner(texture.getContext());
    texture.refresh();
}

export const bloc = (c, couleur, x, y, l, h) => {
    c.fillStyle = couleur;
    c.fillRect(x, y, l, h);
};

export function polygone(c, couleur, points) {
    c.fillStyle = couleur;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.fill();
}

export function disque(c, couleur, x, y, rayon) {
    c.fillStyle = couleur;
    for (let dy = -rayon; dy <= rayon; dy++) {
        const demi = Math.round(Math.sqrt(rayon * rayon - dy * dy));
        c.fillRect(x - demi, y + dy, demi * 2 + 1, 1);
    }
}

export function lettres(c, lignes, palette, x0 = 0, y0 = 0) {
    lignes.forEach((ligne, y) =>
        [...ligne].forEach((lettre, x) => {
            if (lettre !== '.') bloc(c, palette[lettre], x0 + x, y0 + y, 1, 1);
        })
    );
}

export const contour = (c, trait, fond, x, y, l, h) => {
    bloc(c, trait, x, y, l, h);
    bloc(c, fond, x + 1, y + 1, l - 2, h - 2);
};
