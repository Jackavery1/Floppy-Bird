/**
 * Attaques des boss et pièges des niveaux. Chacune s'évite en changeant de hauteur : c'est la
 * seule chose que savent faire les douze personnages.
 *
 * Un tir est un objet simple : `type`, sa position, son âge. `CREER` le lance, `AVANCER` le bouge
 * et dit s'il touche l'oiseau.
 */
import { DEMI_H, SOL_Y } from './vols.js';

export const ALERTE = 62;
export const DUREE = 30;
export const HAUTEUR_RAYON = 60;
export const RAYON_NOTE = 20;
export const BOSS_X = 226;
const DEMI_L = 10;
const CHARGE_PAS = 64;
const RETOUR_PAS = 170;
const HAUTEURS = [230, 300, 180, 320, 250, 200, 280];

const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));
const hauteur = (tour) => HAUTEURS[tour % HAUTEURS.length];

/** L'oiseau touche-t-il une colonne ouverte entre `y - ecart/2` et `y + ecart/2` ? */
export function toucheColonne({ oiseau }, x, y, ecart, largeur) {
    if (oiseau.x + DEMI_L < x || oiseau.x - DEMI_L > x + largeur) return false;
    return oiseau.y - DEMI_H < y - ecart / 2 || oiseau.y + DEMI_H > y + ecart / 2;
}

/** Même colonne, mais pleine au milieu : on passe dessus ou dessous. */
export function toucheBloc({ oiseau }, x, y, haut, largeur) {
    if (oiseau.x + DEMI_L < x || oiseau.x - DEMI_L > x + largeur) return false;
    return Math.abs(oiseau.y - y) < haut / 2 + DEMI_H - 2;
}

export const touchePoint = ({ oiseau }, x, y, rayon) =>
    Math.hypot(oiseau.x - x, oiseau.y - y) < rayon + DEMI_H;

const rayon = (y, h = HAUTEUR_RAYON) => ({ type: 'rayon', x: 0, y, h, age: 0 });

/**
 * @typedef {{ x: number, tour: number, vitesse: number, ecart: number }} Depart
 * @type {Record<string, (etat: any, depart: Depart) => any[]>}
 */
export const CREER = {
    onde: (_etat, { x, tour, vitesse, ecart }) => [
        { type: 'onde', x, y: hauteur(tour), ecart, vitesse },
    ],
    /** Trois ondes serrées, dont l'ouverture se décale peu à peu. */
    grille: (_etat, { x, tour, vitesse, ecart }) => {
        const pente = tour % 2 ? 34 : -34;
        return [0, 1, 2].map((i) => ({
            type: 'onde',
            x: x + i * 104,
            y: hauteur(tour) * 0.6 + 96 + pente * (i - 1),
            ecart,
            vitesse,
        }));
    },
    /** Vise la hauteur de l'oiseau. */
    rayon: ({ oiseau }) => [rayon(borner(oiseau.y, 70, SOL_Y - 50))],
    /** Deux barres fixes : le salut est entre elles, ou dehors. */
    double: (_etat, { tour }) => (tour % 2 ? [120, 350] : [60, 235, 410]).map((y) => rayon(y, 64)),
    /** Quatre becs plantés à intervalles réguliers. */
    pics: (_etat, { tour }) => [0, 1, 2, 3].map((i) => rayon((tour % 2 ? 22 : 72) + i * 118, 40)),
    /** Une moitié de l'écran, puis l'autre. */
    moitie: (_etat, { tour }) => [rayon(tour % 2 ? 105 : SOL_Y - 105, 210)],
    /** Deux mâchoires se referment : reste entre elles. */
    etau: (_etat, { tour, ecart }) => [{ type: 'etau', x: 0, y: hauteur(tour), ecart, age: 0 }],
    disques: ({ oiseau }, { x, vitesse }) =>
        [0, -118, 118].map((decalage, i) => ({
            type: 'disque',
            x: x + i * 34,
            y: borner(oiseau.y + decalage, 30, SOL_Y - 30),
            vitesse,
        })),
    /** Trois projectiles lancés en cloche. */
    bombes: (_etat, { x, vitesse }) =>
        [-6.6, -4.4, -1.8].map((vy, i) => ({
            type: 'bombe',
            x: x + i * 30,
            y: 250,
            vy,
            vitesse: vitesse * 0.86,
        })),
    /** Un projectile lent qui suit l'oiseau. */
    tete: (_etat, { x, tour, vitesse }) => [
        { type: 'tete', x, y: hauteur(tour), vitesse: vitesse * 0.8 },
    ],
    /** Un long corps qui ondule : on passe au-dessus ou au-dessous. */
    serpent: (_etat, { x, tour, vitesse }) =>
        Array.from({ length: 9 }, (_, i) => ({
            type: 'anneau',
            x: x + i * 19,
            y: 0,
            base: tour % 2 ? 338 : 132,
            rang: i,
            age: 0,
            vitesse,
        })),
    boomerang: (_etat, { x, tour }) => [
        { type: 'boomerang', x, y: 0, base: hauteur(tour), sens: tour % 2 ? 1 : -1, age: 0 },
    ],
    /** Le boss se jette sur la ligne où il se trouve. */
    charge: ({ boss }) => [{ type: 'charge', x: 0, y: boss.y, h: 96, age: 0 }],
    note: (_etat, { x, tour }) => [
        { type: 'note', x: x - 20, y: hauteur(tour), base: hauteur(tour), vitesse: 2.1, age: 0 },
    ],
};

const projectile = (rayonTir) => (etat, tir) => touchePoint(etat, tir.x, tir.y, rayonTir);
const filer = (tir) => {
    tir.x -= tir.vitesse;
    tir.mort = tir.x < -60;
};

/** @type {Record<string, (etat: any, tir: any) => boolean>} rend vrai si l'oiseau est touché */
export const AVANCER = {
    onde(etat, tir) {
        filer(tir);
        return toucheColonne(etat, tir.x, tir.y, tir.ecart, 12);
    },
    rayon({ oiseau }, tir) {
        tir.age++;
        tir.mort = tir.age > ALERTE + DUREE;
        return tir.age >= ALERTE && Math.abs(oiseau.y - tir.y) < tir.h / 2 + DEMI_H - 3;
    },
    etau({ oiseau }, tir) {
        tir.age++;
        tir.mort = tir.age > ALERTE + DUREE;
        return tir.age >= ALERTE && Math.abs(oiseau.y - tir.y) > tir.ecart / 2 - DEMI_H + 3;
    },
    disque(etat, tir) {
        filer(tir);
        return projectile(10)(etat, tir);
    },
    bombe(etat, tir) {
        filer(tir);
        tir.vy += 0.13;
        tir.y += tir.vy;
        if (tir.y > SOL_Y) tir.mort = true;
        return projectile(11)(etat, tir);
    },
    tete(etat, tir) {
        filer(tir);
        tir.y += borner(etat.oiseau.y - tir.y, -1.05, 1.05);
        return projectile(12)(etat, tir);
    },
    anneau(etat, tir) {
        filer(tir);
        tir.age++;
        tir.mort = tir.x < -30;
        tir.y = tir.base + 62 * Math.sin(tir.age * 0.045 + tir.rang * 0.42);
        return projectile(10)(etat, tir);
    },
    boomerang(etat, tir) {
        tir.age++;
        const part = tir.age / RETOUR_PAS;
        tir.x = BOSS_X - 236 * Math.sin(Math.PI * part);
        tir.y = tir.base + 78 * tir.sens * Math.sin(2 * Math.PI * part);
        tir.mort = part >= 1;
        return projectile(14)(etat, tir);
    },
    charge(etat, tir) {
        const { boss, oiseau } = etat;
        tir.age++;
        const part = borner((tir.age - ALERTE) / CHARGE_PAS, 0, 1);
        boss.x = BOSS_X - 250 * Math.sin(Math.PI * part);
        boss.y = tir.y;
        tir.mort = part >= 1;
        if (part === 0 || Math.abs(oiseau.x - boss.x) > 50) return false;
        return Math.abs(oiseau.y - tir.y) < tir.h / 2 + DEMI_H - 6;
    },
    note(etat, tir) {
        filer(tir);
        tir.age++;
        tir.y = tir.base + 14 * Math.sin(tir.age * 0.07);
        return false;
    },
};
