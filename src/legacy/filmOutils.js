/** Outils communs aux films : objets d'un plan, courbes et petits effets. */
import { GAME_CONFIG } from '../config.js';
import { prefersReducedMotion } from '../motion.js';
import { prolongerDecor } from './coquille.js';
import { creerDecor } from './decors.js';
import { SOL_Y } from './vols.js';

export const L = GAME_CONFIG.width;
export const H = GAME_CONFIG.height;
const ELEVES = ['hurlotte', 'riffbec', 'boulonbat', 'orguepe', 'grondin', 'escarbille'];

export const borner = (v) => Math.min(1, Math.max(0, v));
/** Part accomplie entre `debut` et `fin`, adoucie. */
export const entre = (p, debut, fin) => {
    const x = borner((p - debut) / (fin - debut));
    return x * x * (3 - 2 * x);
};
export const melange = (a, b, x) => a + (b - a) * x;

/** Force des secousses et des flashs : nulle si le joueur préfère moins d'animations. */
export const intensite = () => (prefersReducedMotion() ? 0 : 1);

/** Un son de `config.js`, une note `[personnage, rang]` ou une action, à cet instant du plan. */
/** @typedef {[number, string | [string, number] | (() => void)]} Son */
/** @typedef {{ duree: number, legende: string, sansBande?: boolean, sons?: Son[], creer: (o: ReturnType<typeof outils>, scene: any) => (p: number, ms: number) => void }} Plan */

/** Objets d'un plan, retirés ensemble à la fin. */
export function outils(scene) {
    const objets = [];
    const garder = (objet) => {
        objets.push(objet);
        return objet;
    };
    const image = (cle, x, y, echelle = 1) =>
        garder(scene.add.image(x, y, `lg-${cle}`)).setScale(echelle);
    return {
        image,
        objet: garder,
        decor(nom, gris = false) {
            creerDecor(scene, nom);
            // Le premier décor d'un plan est celui du fond.
            if (!objets.length) prolongerDecor(scene, nom, gris ? 0 : 1);
            return image(`decor-${nom}${gris ? '-gris' : ''}`, L / 2, H / 2);
        },
        /** Les élèves, posés au sol. */
        eleves: (y = SOL_Y - 14) =>
            ELEVES.map((nom, i) => image(nom, 26 + i * 47, y, 1.5).setData('y', y)),
        colonne(x, y, ecart) {
            const haut = image('obstacle-pilier', x, y - ecart / 2)
                .setOrigin(0.5, 1)
                .setFlipY(true);
            const bas = image('obstacle-pilier', x, y + ecart / 2).setOrigin(0.5, 0);
            return [haut, bas];
        },
        forme: () => garder(scene.add.graphics()),
        texte: (x, y, contenu, taille, couleur = '#fdd835') =>
            garder(
                scene.add.text(x, y, contenu, {
                    fontFamily: '"Press Start 2P"',
                    fontSize: `${taille}px`,
                    color: couleur,
                    stroke: '#14091f',
                    strokeThickness: Math.round(taille / 3),
                    align: 'center',
                    wordWrap: { width: L - 24 },
                })
            ).setOrigin(0.5),
        eclat(x, y, couleur = 0xfff0b8) {
            const points = Array.from({ length: 10 }, () => image('pixel', x, y).setTint(couleur));
            return (part) =>
                points.forEach((point, i) => {
                    const angle = (i * Math.PI) / 5;
                    const loin = 8 + 34 * part;
                    point.setPosition(x + loin * Math.cos(angle), y + loin * Math.sin(angle));
                    point.setAlpha(part > 0 && part < 1 ? 1 - part : 0);
                });
        },
        vider: () => objets.splice(0).forEach((objet) => objet.destroy()),
    };
}

export const respirer = (eleves, ms, force = 3) =>
    eleves.forEach((eleve, i) =>
        eleve.setY(eleve.getData('y') - Math.abs(Math.sin(ms / 170 + i * 1.3)) * force)
    );

/** Une forme de cercle qui s'élargit : cri, souffle ou onde. */
export function ondes(g, x, y, part, couleur, sens = 1) {
    if (part <= 0 || part >= 1) return;
    for (let i = 0; i < 3; i++) {
        const avance = part * 1.3 - i * 0.16;
        if (avance <= 0 || avance >= 1) continue;
        g.lineStyle(4, couleur, 1 - avance).beginPath();
        const milieu = sens > 0 ? 0 : Math.PI;
        g.arc(x, y, 14 + avance * 110, milieu - 0.6, milieu + 0.6).strokePath();
    }
}
