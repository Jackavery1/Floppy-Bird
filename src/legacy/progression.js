/** Avancée du mode aventure, gardée sur l'appareil. */
import { noteStorageWriteFailure } from '../storageFail.js';
import { STORAGE_KEYS } from '../storageKeys.js';

/** @returns {{ vue: boolean, tuto: boolean, gagnes: string[], passees: string[], notes: Record<string, number> }} */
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
        };
    } catch {
        return { vue: false, tuto: false, gagnes: [], passees: [], notes: {} };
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
