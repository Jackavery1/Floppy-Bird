/** Dessine les attaques en cours : bandes, ondes et projectiles. */
import { GAME_CONFIG } from '../config.js';
import { ALERTE, PRESSE_BAS } from './attaques.js';
import { coteDe } from './dessinsAttaques.js';
import { cleProjectile } from './dessinsBoss.js';
import { MURS } from './dessinsMurs.js';
import { SOL_Y } from './vols.js';

const L = GAME_CONFIG.width;
const DANGER = 0xff3d5e;
const VIOLET = 0x6b5cff;
const CLAIR = 0xefeaff;
const PROJECTILES_MAX = 22;
/** Bord et cœur des rayons, selon qui les lance. */
const COULEURS = {
    larsen: [0xff2e4d, 0xffe0e6],
    fusion: [0xff6a1f, 0xfff0b0],
    cantor: [0xc9a227, 0xfff6cf],
    brume: [0x1f5f7a, 0xdff9ff],
    courtjus: [0x7fbf2a, 0xf4ffd0],
    grandpic: [0x7a4a2a, 0xe0b080],
    rideau: [0x8a1226, 0xc0283e],
    coucou: [0x8a5a1c, 0xf0c052],
};

/** Une bande qui prévient en rouge, puis frappe en blanc. */
function bande(g, y, h, age, [ombre, clair] = [VIOLET, CLAIR]) {
    // Un âge négatif : ce rayon-là viendra plus tard.
    if (h <= 0 || age < 0) return;
    if (age < ALERTE) {
        g.fillStyle(DANGER, 0.12 + 0.2 * ((age % 16) / 16)).fillRect(0, y, L, h);
        g.fillStyle(DANGER, 0.9)
            .fillRect(0, y, L, 2)
            .fillRect(0, y + h - 2, L, 2);
        return;
    }
    const bord = Math.min(9, h / 5);
    g.fillStyle(ombre, 1).fillRect(0, y, L, h);
    g.fillStyle(clair, 1).fillRect(0, y + bord, L, h - 2 * bord);
}

/** Une plaque d'acier descend du plafond. */
function presse(g, { age, haut }) {
    if (age < ALERTE) bande(g, 0, PRESSE_BAS, age);
    if (haut < 2) return;
    g.fillStyle(0x14091f, 1).fillRect(0, 0, L, haut);
    g.fillStyle(0x5f7479, 1).fillRect(0, 0, L, haut - 26);
    for (const x of [40, 134, 228])
        g.fillStyle(0x9fb4b8, 1).fillRect(x, 0, 20, Math.max(0, haut - 26));
    for (let x = -20; x < L; x += 32)
        g.fillStyle(0xffd45a, 1).fillPoints(
            [
                { x, y: haut - 3 },
                { x: x + 12, y: haut - 23 },
                { x: x + 28, y: haut - 23 },
                { x: x + 16, y: haut - 3 },
            ],
            true
        );
}

/** Tout est noir, sauf un rond de lumière qui se promène. */
function projecteur(g, { age, y, ecart }) {
    const [haut, bas] = [y - ecart / 2, y + ecart / 2];
    if (age < ALERTE) {
        bande(g, 0, haut, age);
        bande(g, bas, SOL_Y - bas, age);
        return;
    }
    g.fillStyle(0x07040d, 0.94)
        .fillRect(0, 0, L, haut)
        .fillRect(0, bas, L, SOL_Y - bas);
    g.fillStyle(0xfff1c9, 0.12).fillRect(0, haut, L, ecart);
    g.fillStyle(0xffe59a, 1)
        .fillRect(0, haut - 2, L, 3)
        .fillRect(0, bas - 1, L, 3);
}

function onde(g, tir, temps, [ombre, clair] = [VIOLET, CLAIR]) {
    for (let y = 0; y < SOL_Y; y += 8) {
        if (Math.abs(y + 4 - tir.y) < tir.ecart / 2) continue;
        const x = tir.x + 4 * Math.sin(y * 0.09 + temps * 0.3);
        g.fillStyle(ombre, 1).fillRect(x - 1, y, 14, 8);
        g.fillStyle(clair, 1).fillRect(x + 3, y, 6, 8);
    }
}

/**
 * @param {ReturnType<typeof import('./logique.js').creerPartie>} etat
 * @param {{ graphique: any, image: (cle: string) => any }} outils
 */
export function creerVueAttaques(etat, { graphique: g, image }) {
    // Dans un parcours, le piège ressemble à ce que lance le boss du même monde.
    const lanceur = etat.niveau.boss ?? etat.niveau.piege?.dessin ?? etat.niveau.dessinPiege;
    const cle = cleProjectile(lanceur ?? 'larsen');
    const couleurs = COULEURS[lanceur];
    const projectiles = Array.from({ length: PROJECTILES_MAX }, () => image('note'));

    /** @type {Record<string, (tir: any) => void>} ce qui se dessine à chaque image */
    const FORMES = {
        rayon: (tir) => bande(g, tir.y - tir.h / 2, tir.h, tir.age, couleurs),
        charge: (tir) => tir.age < ALERTE && bande(g, tir.y - tir.h / 2, tir.h, tir.age),
        etau(tir) {
            const haut = tir.y - tir.ecart / 2;
            bande(g, 0, haut, tir.age, couleurs);
            bande(g, haut + tir.ecart, SOL_Y - haut - tir.ecart, tir.age, couleurs);
        },
        onde: (tir) => onde(g, tir, etat.temps, couleurs),
        mur: (tir) => MURS[tir.forme](g, tir, etat.temps),
        presse: (tir) => presse(g, tir),
        projecteur: (tir) => projecteur(g, tir),
    };

    function placer(objet, tir) {
        objet.setVisible(true).setPosition(tir.x, tir.y);
        if (tir.type === 'note') {
            objet.setTexture('lg-note').setRotation(0);
            objet.setScale(1.7 + 0.2 * Math.sin(etat.temps * 0.2));
        } else if (tir.type === 'proj') {
            objet.setTexture(`lg-objet-${tir.forme}`);
            objet.setScale((tir.r * 2.1) / coteDe(tir.forme));
            objet.setRotation(tir.roule ? -tir.age * 0.05 : 0.12 * Math.sin(tir.age * 0.12));
        } else {
            objet.setTexture(cle).setScale(1.1);
            objet.setRotation(-etat.temps * 0.12);
        }
    }

    return function dessiner() {
        g.clear();
        let libre = 0;
        for (const tir of etat.tirs) {
            if (tir.type in FORMES) FORMES[tir.type](tir);
            else if (libre < projectiles.length) placer(projectiles[libre++], tir);
        }
        for (; libre < projectiles.length; libre++) projectiles[libre].setVisible(false);
    };
}
