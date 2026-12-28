/**
 * Attaques des boss et pièges des niveaux. Chacune s'évite en changeant de hauteur : c'est la
 * seule chose que savent faire les douze personnages.
 *
 * Un tir est un objet simple : `type`, sa position, son âge. `CREER`, dans `lancers.js`, le lance ;
 * `AVANCER` le bouge et dit s'il touche l'oiseau.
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
export const PRESSE_BAS = 236;

export const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));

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

/** Ce qui bouge dans chaque mur. `q` va de 0, au départ, à 1, devant l'oiseau. */
const FORMES = {
    /** Larsen : l'ouverture monte et descend en approchant. */
    vibre(tir) {
        const y = tir.y + 52 * Math.sin(tir.age * 0.06 + tir.phase);
        [tir.haut, tir.bas] = [y - tir.ecart / 2, y + tir.ecart / 2];
    },
    /** Castagnettes : elles s'ouvrent et claquent. */
    machoire(tir) {
        const e = tir.ecart * (0.8 + 0.4 * Math.abs(Math.cos(tir.age * 0.045)));
        [tir.haut, tir.bas] = [tir.y - e / 2, tir.y + e / 2];
    },
    /** Fusion : la lave jaillit du sol en arrivant. */
    geyser(tir, q) {
        tir.bas = SOL_Y - tir.h * Math.min(1, q * 1.7);
    },
    /** Congère : elles poussent au plafond. */
    glace(tir, q) {
        tir.haut = tir.h * Math.min(1, q * 1.7);
    },
    /** L'Abyssal : un bras, d'en haut ou d'en bas, qui ondule. */
    tentacule(tir) {
        const h = tir.h + 26 * Math.sin(tir.age * 0.05 + tir.phase);
        if (tir.envers) tir.haut = h;
        else tir.bas = SOL_Y - h;
    },
    secousse() {},
    sable() {},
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
    mur({ oiseau }, tir) {
        filer(tir);
        tir.age++;
        tir.mort = tir.x < -tir.larg - 10;
        FORMES[tir.forme](tir, borner((BOSS_X - tir.x) / (BOSS_X - 92), 0, 1));
        if (oiseau.x + DEMI_L < tir.x || oiseau.x - DEMI_L > tir.x + tir.larg) return false;
        return oiseau.y - DEMI_H + 2 < tir.haut || oiseau.y + DEMI_H - 2 > tir.bas;
    },
    proj(etat, tir) {
        tir.age++;
        tir.x -= tir.vx;
        tir.vy += tir.chute;
        // La base suit la course ; le balancement s'y ajoute.
        tir.base = (tir.base ?? tir.y) + tir.vy;
        if (tir.vise) tir.base += borner(etat.oiseau.y - tir.base, -tir.vise, tir.vise);
        tir.y = tir.base + (tir.sway ? tir.sway * Math.sin(tir.age * 0.06) : 0);
        if (tir.grossit && tir.r < 74) {
            tir.r += tir.grossit;
            tir.base -= tir.grossit;
        }
        tir.mort = tir.x < -tir.r - 20 || tir.y < -400 || (tir.vy > 0 && tir.y > SOL_Y - 4);
        return touchePoint(etat, tir.x, tir.y, tir.r - 3);
    },
    /** Le plafond descend, attend, remonte. */
    presse({ oiseau }, tir) {
        tir.age++;
        const pas = tir.age - ALERTE;
        const part = pas < 0 ? 0 : Math.min(1, pas / 40) - borner((pas - 74) / 30, 0, 1);
        tir.haut = PRESSE_BAS * part;
        tir.mort = pas > 104;
        return pas > 0 && oiseau.y - DEMI_H + 2 < tir.haut;
    },
    /** Le rond de lumière se promène ; dehors, le noir mord. */
    projecteur({ oiseau }, tir) {
        tir.age++;
        const pas = tir.age - ALERTE;
        tir.y = borner(tir.base + (pas > 0 ? 88 * Math.sin(pas * 0.034) : 0), 80, SOL_Y - 80);
        tir.mort = pas > 150;
        return pas > 0 && Math.abs(oiseau.y - tir.y) > tir.ecart / 2 - 2;
    },
    note(etat, tir) {
        filer(tir);
        tir.age++;
        tir.y = tir.base + 14 * Math.sin(tir.age * 0.07);
        return false;
    },
};
