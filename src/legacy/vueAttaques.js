/** Dessine les attaques en cours : bandes, ondes et projectiles. */
import { GAME_CONFIG } from '../config.js';
import { ALERTE } from './attaques.js';
import { cleProjectile } from './dessinsBoss.js';
import { SOL_Y } from './vols.js';

const L = GAME_CONFIG.width;
const DANGER = 0xff3d5e;
const VIOLET = 0x6b5cff;
const CLAIR = 0xefeaff;
const PROJECTILES_MAX = 14;

/** Une bande qui prévient en rouge, puis frappe en blanc. */
function bande(g, y, h, age) {
    if (h <= 0) return;
    if (age < ALERTE) {
        g.fillStyle(DANGER, 0.12 + 0.2 * ((age % 16) / 16)).fillRect(0, y, L, h);
        g.fillStyle(DANGER, 0.9)
            .fillRect(0, y, L, 2)
            .fillRect(0, y + h - 2, L, 2);
        return;
    }
    const bord = Math.min(9, h / 5);
    g.fillStyle(VIOLET, 1).fillRect(0, y, L, h);
    g.fillStyle(CLAIR, 1).fillRect(0, y + bord, L, h - 2 * bord);
}

function onde(g, tir, temps) {
    for (let y = 0; y < SOL_Y; y += 8) {
        if (Math.abs(y + 4 - tir.y) < tir.ecart / 2) continue;
        const x = tir.x + 4 * Math.sin(y * 0.09 + temps * 0.3);
        g.fillStyle(VIOLET, 1).fillRect(x - 1, y, 14, 8);
        g.fillStyle(CLAIR, 1).fillRect(x + 3, y, 6, 8);
    }
}

/**
 * @param {ReturnType<typeof import('./logique.js').creerPartie>} etat
 * @param {{ graphique: any, image: (cle: string) => any }} outils
 */
export function creerVueAttaques(etat, { graphique: g, image }) {
    // Dans un parcours, le piège ressemble à ce que lance le boss du même monde.
    const cle = cleProjectile(etat.niveau.boss ?? etat.niveau.piege?.dessin ?? 'larsen');
    const projectiles = Array.from({ length: PROJECTILES_MAX }, () => image('note'));

    return function dessiner() {
        g.clear();
        let libre = 0;
        for (const tir of etat.tirs) {
            if (tir.type === 'rayon') bande(g, tir.y - tir.h / 2, tir.h, tir.age);
            else if (tir.type === 'charge') {
                if (tir.age < ALERTE) bande(g, tir.y - tir.h / 2, tir.h, tir.age);
            } else if (tir.type === 'etau') {
                const haut = tir.y - tir.ecart / 2;
                bande(g, 0, haut, tir.age);
                bande(g, haut + tir.ecart, SOL_Y - haut - tir.ecart, tir.age);
            } else if (tir.type === 'onde') onde(g, tir, etat.temps);
            else if (libre < projectiles.length) {
                const note = tir.type === 'note';
                const objet = projectiles[libre++].setVisible(true).setPosition(tir.x, tir.y);
                objet.setTexture(note ? 'lg-note' : cle);
                objet.setScale(note ? 1.7 + 0.2 * Math.sin(etat.temps * 0.2) : 1.1);
                objet.setRotation(note ? 0 : -etat.temps * 0.12);
            }
        }
        for (; libre < projectiles.length; libre++) projectiles[libre].setVisible(false);
    };
}
