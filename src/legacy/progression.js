/** Avancée du mode aventure, gardée sur l'appareil. */
import { noteStorageWriteFailure } from '../storageFail.js';
import { STORAGE_KEYS } from '../storageKeys.js';
import { estMeilleure } from './tournee.js';

/** @returns {{ vue: boolean, tuto: boolean, gagnes: string[], passees: string[], notes: Record<string, number>, aide: boolean, tournee: null | { boss: number, pas: number } }} */
export function lireProgression() {
    try {
        const lu = JSON.parse(localStorage.getItem(STORAGE_KEYS.legacy) ?? '{}') ?? {};
        return {
            vue: lu.vue === true,
            // Qui a déjà gagné une épreuve sait voler.
            tuto: lu.tuto === true || (Array.isArray(lu.gagnes) && lu.gagnes.length > 0),
            gagnes: Array.isArray(lu.gagnes) ? lu.gagnes : [],
            passees: Array.isArray(lu.passees) ? lu.passees : [],
            notes: lu.notes && typeof lu.notes === 'object' ? lu.notes : {},
            aide: lu.aide === true,
            tournee: Number.isInteger(lu.tournee?.boss) ? lu.tournee : null,
        };
    } catch {
        return {
            vue: false,
            tuto: false,
            gagnes: [],
            passees: [],
            notes: {},
            aide: false,
            tournee: null,
        };
    }
}

function enregistrer(progression) {
    try {
        localStorage.setItem(STORAGE_KEYS.legacy, JSON.stringify(progression));
    } catch {
        noteStorageWriteFailure();
    }
}

export function marquerIntroVue() {
    enregistrer({ ...lireProgression(), vue: true });
}

/** @param {boolean} aide cœurs infinis */
export function marquerAide(aide) {
    enregistrer({ ...lireProgression(), aide });
}

/** @param {{ boss: number, pas: number }} resultat @returns {boolean} nouveau record */
export function marquerTournee(resultat) {
    const progression = lireProgression();
    if (!estMeilleure(resultat, progression.tournee)) return false;
    enregistrer({ ...progression, tournee: resultat });
    return true;
}

/** Ce que les trophées ont besoin de savoir. */
export function resumeAventure() {
    const { gagnes, notes, tournee } = lireProgression();
    return {
        gagnes,
        notes: Object.values(notes).reduce((total, n) => total + n, 0),
        tournee: tournee?.boss ?? 0,
    };
}

export function marquerTuto() {
    enregistrer({ ...lireProgression(), tuto: true });
}

/** @param {string} id @param {number} notes notes attrapées pendant l'épreuve */
export function marquerGagne(id, notes) {
    const progression = lireProgression();
    enregistrer({
        ...progression,
        gagnes: [...new Set([...progression.gagnes, id])],
        notes: { ...progression.notes, [id]: Math.max(notes, progression.notes[id] ?? 0) },
    });
}

/** Épreuve passée après plusieurs échecs : la suite s'ouvre, sans étoile. @param {string} id */
export function marquerPassee(id) {
    const progression = lireProgression();
    enregistrer({ ...progression, passees: [...new Set([...progression.passees, id])] });
}
