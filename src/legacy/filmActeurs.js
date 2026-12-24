/** Ce que les acteurs des films savent faire : leur numéro, le Silence, la partition, le titre. */
import { borner, entre, L, melange } from './filmOutils.js';

/** Des notes qui montent d'un point et s'effacent, tant que `force` n'est pas nulle. */
export function fontaine(o, nombre = 6) {
    const notes = Array.from({ length: nombre }, () => o.image('note', 0, 0));
    return (x, y, ms, force = 1, echelle = 1.1) =>
        notes.forEach((note, i) => {
            const vie = (ms / 1700 + i / nombre) % 1;
            note.setPosition(x + ((i * 37) % 64) - 32 + 10 * Math.sin(vie * 6 + i), y - vie * 130);
            note.setScale(echelle).setAlpha(force * Math.min(1, vie * 6) * (1 - vie));
        });
}

/**
 * Le numéro de chacun, en boucle : décalage, angle et taille selon le temps. `v` va de 0 à 1.
 * @type {Record<string, (v: number, ms: number) => { x?: number, y?: number, angle?: number, sx?: number, sy?: number }>}
 */
export const NUMEROS = {
    // Il salue, glisse et s'étale.
    riffbec: (v) => {
        const chute = entre(v, 0.45, 0.6) - entre(v, 0.85, 0.95);
        return { x: chute * 12, y: chute * 6, angle: chute * 1.7 };
    },
    boulonbat: (_v, ms) => ({
        y: -Math.abs(Math.sin(ms / 70)) * 7,
        angle: 0.25 * Math.sin(ms / 70),
    }),
    escarbille: (v) => {
        const souffle = Math.sin(Math.PI * borner(v * 2.4));
        return { sx: 1 + souffle * 0.35, sy: 1 + souffle * 0.35, y: -souffle * 8 };
    },
    // Elle prend son élan, puis hurle.
    hurlotte: (v, ms) => {
        const cri = v > 0.5 && v < 0.85 ? 1 : 0;
        const elan = entre(v, 0.2, 0.5) * (1 - cri);
        return {
            x: cri * 3 * Math.sin(ms / 16),
            sx: 1 - elan * 0.2 + cri * 0.3,
            sy: 1 + elan * 0.2,
        };
    },
    grondin: (_v, ms) => ({ y: 8, angle: 1.4, sy: 1 + 0.1 * Math.sin(ms / 420) }),
    orguepe: (_v, ms) => ({ x: 15 * Math.sin(ms / 210), y: -9 + 8 * Math.sin(ms / 105) }),
    theremite: (_v, ms) => ({ y: -16 + 9 * Math.sin(ms / 300), angle: 0.35 * Math.sin(ms / 390) }),
    accordillo: (v) => ({ x: -46 + 92 * v, angle: v * 14, sx: 0.85, sy: 0.85 }),
    // Un saut réussi, un saut raté.
    xylofaon: (v) => {
        const saut = v < 0.4 ? Math.sin((v / 0.4) * Math.PI) * 26 : 0;
        const rate = entre(v, 0.45, 0.55) - entre(v, 0.85, 0.95);
        return { y: rate * 8 - saut, sy: 1 - rate * 0.5, sx: 1 + rate * 0.3 };
    },
    cornemouette: (v) => {
        const gonfle = entre(v, 0, 0.6) - entre(v, 0.6, 0.68);
        return { sx: 1 + gonfle * 0.55, sy: 1 + gonfle * 0.55, y: -gonfle * 12 };
    },
    contrebasset: (_v, ms) => ({ y: -26, angle: Math.PI + 0.12 * Math.sin(ms / 260) }),
    metrognome: (_v, ms) => ({ angle: Math.sin(ms / 318) > 0 ? 0.28 : -0.28 }),
};

/** Place un personnage à cet instant de son numéro. */
export function jouerNumero(acteur, nom, ms, x, y, echelle, decalage = 0) {
    const pose = NUMEROS[nom]((ms / 1700 + decalage) % 1, ms);
    const { x: dx = 0, y: dy = 0, angle = 0, sx = 1, sy = 1 } = pose;
    const ampleur = echelle / 2.2;
    acteur.setPosition(x + dx * ampleur, y + dy * ampleur).setRotation(angle);
    acteur.setScale(echelle * sx, echelle * sy);
}

/** La masse noire et son regard, à la taille voulue. */
export function creerSilence(o) {
    const masse = o.image('silence', 0, 0);
    const regard = o.image('regard', 0, 0);
    return {
        /** @param {number} ouvert de 0, yeux fermés, à 1 @param {number} alpha */
        placer(x, y, taille, ouvert = 1, alpha = 1) {
            masse.setPosition(x, y).setScale(taille).setAlpha(alpha);
            regard.setPosition(x - 4 * taille, y).setAlpha(alpha);
            regard.setScale(taille * 0.95, taille * 0.95 * Math.max(0.08, ouvert));
        },
        tourner: (angle) => masse.setRotation(angle),
    };
}

/** Une portée, des notes, et des silences que l'on raye un à un. */
export function creerPartition(o, x, y, largeur = 200) {
    const feuille = o.forme();
    const ratures = o.forme();
    const signes = Array.from({ length: 6 }, (_, i) => ({
        x: x - largeur / 2 + 24 + (i * (largeur - 48)) / 5,
        y: y - 26 + (i % 2) * 48,
    }));
    feuille.fillStyle(0x3a2618).fillRect(x - largeur / 2 - 5, y - 63, largeur + 10, 126);
    feuille.fillStyle(0xf7ecd0).fillRect(x - largeur / 2, y - 58, largeur, 116);
    feuille.fillStyle(0x8f7a5a);
    for (const haut of [y - 44, y + 4])
        for (let i = 0; i < 5; i++)
            feuille.fillRect(x - largeur / 2 + 8, haut + i * 9, largeur - 16, 1);
    feuille.fillStyle(0x4a3cc0);
    for (const { x: sx, y: sy } of signes)
        feuille.fillRect(sx - 7, sy - 12, 5, 24).fillRect(sx + 2, sy - 12, 5, 24);
    return {
        signes,
        /** @param {number} part de 0, rien de rayé, à 1 @param {number} [alpha] */
        rayer(part, alpha = 1) {
            ratures.clear().lineStyle(5, 0xd8213f, alpha);
            signes.forEach(({ x: sx, y: sy }, i) => {
                const trait = borner(part * signes.length - i);
                if (trait <= 0) return;
                ratures.lineBetween(sx - 15, sy + 14, sx - 15 + 30 * trait, sy + 14 - 28 * trait);
            });
        },
    };
}

/** « Maestro » au-dessus de « Legacy » : c'est de lui que les élèves héritent. */
export function titreDuJeu(o, y) {
    const haut = o.texte(L / 2, y - 20, 'MAESTRO', 22, '#ffffff');
    const bas = o.texte(L / 2, y + 20, 'LEGACY', 36);
    return (partBas, partHaut) => {
        bas.setAlpha(partBas).setScale(melange(1.8, 1, partBas));
        haut.setAlpha(partHaut);
    };
}
