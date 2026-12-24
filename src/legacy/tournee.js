/**
 * La tournée : les treize boss d'affilée, avec les mêmes cœurs. S'ouvre après le Silence.
 * Règles seulement, sans affichage.
 */
import { NIVEAUX } from './niveaux.js';

export const COEURS = 5;
/** Index des épreuves, dans l'ordre de l'histoire. */
export const DATES = Object.freeze(
    NIVEAUX.flatMap(({ type }, index) => (type === 'boss' ? [index] : []))
);

export const commencer = () => ({ date: 0, coeurs: COEURS, pas: 0 });

/** Les cœurs suivent d'un boss à l'autre. */
export function preparer(tournee, partie) {
    partie.coeurs = tournee.coeurs;
    partie.coeursMax = COEURS;
}

/**
 * @param {ReturnType<typeof commencer>} tournee @param {{ fini: any, coeurs: number, temps: number }} partie
 * @returns {null | { boss: number, pas: number }} le résultat, quand la tournée est finie
 */
export function terminerDate(tournee, { fini, coeurs, temps }) {
    tournee.pas += temps;
    if (fini === 'gagne') {
        tournee.date++;
        // Un boss vaincu rend un cœur.
        tournee.coeurs = Math.min(COEURS, coeurs + 1);
        if (tournee.date < DATES.length) return null;
    }
    return { boss: tournee.date, pas: tournee.pas };
}

/** Plus de boss d'abord ; à égalité, le plus rapide. */
export const estMeilleure = (resultat, record) =>
    !record ||
    resultat.boss > record.boss ||
    (resultat.boss === record.boss && resultat.pas < record.pas);

export function duree(pas) {
    const secondes = Math.round(pas / 60);
    return `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;
}
