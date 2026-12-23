/** Avancée du mode aventure, gardée sur l'appareil. */
import { noteStorageWriteFailure } from '../storageFail.js';
import { STORAGE_KEYS } from '../storageKeys.js';

/** @returns {{ vue: boolean, gagnes: string[], notes: Record<string, number> }} */
export function lireProgression() {
    try {
        const lu = JSON.parse(localStorage.getItem(STORAGE_KEYS.legacy) ?? '{}') ?? {};
        return {
            vue: lu.vue === true,
            gagnes: Array.isArray(lu.gagnes) ? lu.gagnes : [],
            notes: lu.notes && typeof lu.notes === 'object' ? lu.notes : {},
        };
    } catch {
        return { vue: false, gagnes: [], notes: {} };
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

/** @param {string} id @param {number} notes notes attrapées pendant l'épreuve */
export function marquerGagne(id, notes) {
    const { vue, gagnes, notes: records } = lireProgression();
    enregistrer({
        vue,
        gagnes: [...new Set([...gagnes, id])],
        notes: { ...records, [id]: Math.max(notes, records[id] ?? 0) },
    });
}
