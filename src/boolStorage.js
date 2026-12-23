/** Lecture / écriture de drapeaux booléens `localStorage` (`'1'` / `'0'`). */
import { noteStorageWriteFailure } from './storageFail.js';

/** @param {string} key @param {boolean} [fallback] valeur si rien n'est enregistré */
export function loadBoolFlag(key, fallback = false) {
    try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : raw === '1';
    } catch {
        return fallback;
    }
}

/** @param {string} key @param {boolean} enabled */
export function saveBoolFlag(key, enabled) {
    try {
        localStorage.setItem(key, enabled ? '1' : '0');
    } catch {
        noteStorageWriteFailure();
    }
}
