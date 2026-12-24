/** Le « 3, 2, 1 » avant de reprendre une épreuve. */
import { GAME_CONFIG } from '../config.js';

const DUREE_MS = 2400;

/** @param {any} scene */
export function creerDecompte(scene) {
    let reste = DUREE_MS;
    const chiffre = scene.add
        .text(GAME_CONFIG.centerX, GAME_CONFIG.centerY, '3', {
            fontFamily: '"Press Start 2P"',
            fontSize: '48px',
            color: '#fdd835',
            stroke: '#14091f',
            strokeThickness: 10,
        })
        .setOrigin(0.5)
        .setDepth(60);
    return {
        /** @param {number} delta @returns {boolean} vrai quand la partie peut reprendre */
        avancer(delta) {
            reste -= delta;
            if (reste <= 0) return true;
            chiffre.setText(String(Math.ceil((reste / DUREE_MS) * 3)));
            return false;
        },
        retirer: () => chiffre.destroy(),
    };
}
