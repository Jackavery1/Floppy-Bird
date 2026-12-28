/** Le noir : on ne voit que ce qu'éclaire la lampe du héros, tournée vers l'avant. */
import { GAME_CONFIG } from '../config.js';
import { faitNuit } from './infini.js';
import { creer } from './pinceaux.js';

/** Dessiné à la moitié, puis agrandi : les cercles restent en gros pixels. */
const ECHELLE = 2;
const LARGE = GAME_CONFIG.width + 40;
const HAUTE = GAME_CONFIG.height + 40;
const NOIR = '#07040d';
/** Opacité de chaque cercle, du bord vers la lampe. */
const CERCLES = [
    [92, 0.86],
    [82, 0.68],
    [73, 0.46],
    [65, 0.24],
    [58, 0],
];
const PLEIN = 0.97;
const AVANT = 46;
const VITESSE = 0.045;

function dessinerNuit(c) {
    c.fillStyle = NOIR;
    c.globalAlpha = PLEIN;
    c.fillRect(0, 0, LARGE, HAUTE);
    for (const [r, opacite] of CERCLES) {
        for (let dy = -r; dy < r; dy++) {
            const demi = Math.round(Math.sqrt(r * r - dy * dy) * 1.12);
            const place = [LARGE / 2 - demi, HAUTE / 2 + dy, demi * 2, 1];
            c.clearRect(place[0], place[1], place[2], place[3]);
            c.globalAlpha = opacite;
            c.fillRect(place[0], place[1], place[2], place[3]);
        }
    }
    c.globalAlpha = 1;
}

/** @param {any} scene @param {any} etat @param {(cle: string) => any} image */
export function creerNoir(scene, etat, image) {
    creer(scene, 'lg-nuit', LARGE, HAUTE, dessinerNuit);
    const voile = image('nuit').setScale(ECHELLE).setAlpha(0);
    let part = 0;
    /** @param {number} pas temps passé, en pas de jeu */
    return function dessiner(pas) {
        const noir = etat.niveau.noir || etat.noir > 0 || (etat.infini && faitNuit(etat));
        const vise = noir && !etat.fini ? 1 : 0;
        part += Math.sign(vise - part) * Math.min(Math.abs(vise - part), VITESSE * pas);
        const { x, y } = etat.oiseau;
        voile
            .setVisible(part > 0)
            .setAlpha(part)
            .setPosition(x + AVANT, y);
    };
}
