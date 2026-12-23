/**
 * Une façon de voler par personnage : c'est ce qui rend chaque monde différent.
 * Chaque vol reçoit l'oiseau et les commandes, puis change sa vitesse verticale.
 *
 * `appui` : le joueur vient d'appuyer. `tenu` : il garde le doigt posé.
 * `cible` : hauteur visée par le doigt ou les flèches (thérémine seulement).
 */
import { t } from '../i18n.js';

export const SOL_Y = 470;
/** Demi-hauteur de la boîte de collision. */
export const DEMI_H = 8;

/** @typedef {{ appui?: boolean, tenu?: boolean, cible?: number }} Commandes */

const GRAVITE_REBOND = 0.42;
const PETIT_REBOND = -6.4;
const GRAND_REBOND = -14.6;

/** Le vent pousse vers le haut puis vers le bas ; la neige du décor montre son sens. */
export const ventA = (temps) => 0.17 * Math.sin(temps * 0.021);

/** @type {Record<string, { consigne: string, solSur?: boolean, piloter: (o: any, c: Commandes, temps: number) => void }>} */
export const VOLS = {
    battement: {
        consigne: t('Appuie pour battre des ailes'),
        piloter(o, { appui }) {
            if (appui) o.vy = -6.02;
            o.vy = Math.min(o.vy + 0.41, 11);
        },
    },
    lourd: {
        consigne: t('Il pèse lourd : le sol ne blesse pas'),
        solSur: true,
        piloter(o, { appui }) {
            if (appui) o.vy = -8.6;
            o.vy = Math.min(o.vy + 0.66, 15);
        },
    },
    plane: {
        consigne: t('Maintiens pour monter, relâche pour planer'),
        piloter(o, { tenu }) {
            o.vy = tenu ? Math.max(o.vy - 0.3, -3.6) : Math.min(o.vy + 0.17, 2.7);
        },
    },
    nage: {
        consigne: t('Il flotte : appuie pour plonger'),
        piloter(o, { appui }) {
            if (appui) o.vy = 5.4;
            o.vy = Math.max(o.vy - 0.21, -3.4);
        },
    },
    zigzag: {
        consigne: t('Appuie pour changer de direction'),
        solSur: true,
        piloter(o, { appui }) {
            o.sens ??= -1;
            if (appui) o.sens = -o.sens;
            if (o.y <= DEMI_H) o.sens = 1;
            if (o.y >= SOL_Y - DEMI_H) o.sens = -1;
            o.vy = 3 * o.sens;
        },
    },
    blizzard: {
        consigne: t('Le vent te pousse : regarde la neige'),
        piloter(o, { appui }, temps) {
            if (appui) o.vy = -5.6;
            o.vy = Math.min(o.vy + 0.36 + ventA(temps), 9);
        },
    },
    theremine: {
        consigne: t('Glisse le doigt : il suit ta main'),
        solSur: true,
        piloter(o, { cible = o.y }) {
            o.vy = Math.min(7, Math.max(-7, (cible - o.y) * 0.14));
        },
    },
    rebond: {
        consigne: t('Maintiens pour plonger et rebondir haut'),
        solSur: true,
        piloter(o, { tenu }) {
            if (o.y >= SOL_Y - DEMI_H) {
                o.vy = tenu ? GRAND_REBOND : PETIT_REBOND;
                // Il faut relâcher puis maintenir de nouveau pour replonger.
                o.replonge = false;
                return;
            }
            if (!tenu) o.replonge = true;
            o.vy = tenu && o.replonge ? Math.max(o.vy, 9) : Math.min(o.vy + GRAVITE_REBOND, 12);
        },
    },
};

/**
 * Déplace l'oiseau d'un pas. Rend `true` s'il s'écrase au sol.
 * @param {any} oiseau @param {string} vol @param {Commandes} commandes @param {number} temps
 */
export function deplacer(oiseau, vol, commandes, temps) {
    const { piloter, solSur } = VOLS[vol];
    piloter(oiseau, commandes, temps);
    oiseau.y += oiseau.vy;
    if (oiseau.y < DEMI_H) {
        oiseau.y = DEMI_H;
        oiseau.vy = Math.max(0, oiseau.vy);
    }
    if (oiseau.y <= SOL_Y - DEMI_H) return false;
    oiseau.y = SOL_Y - DEMI_H;
    if (solSur) return false;
    // On rebondit : le sol coûte un cœur, pas la partie.
    oiseau.vy = -6;
    return true;
}
