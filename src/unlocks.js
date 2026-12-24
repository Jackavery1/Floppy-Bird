/**
 * Ce que le menu propose : l'aventure seule au début, puis le reste s'ouvre avec l'histoire.
 * Un joueur qui avait déjà des parties avant l'aventure garde tout.
 */
import { getRival } from './friendChallenge.js';
import { MONDES, NIVEAUX } from './legacy/niveaux.js';
import { lireProgression } from './legacy/progression.js';
import { noteStorageWriteFailure } from './storageFail.js';
import { STORAGE_KEYS } from './storageKeys.js';
import { loadRoundsStarted } from './tutorialStorage.js';

/** Boss vaincu (ou épreuve passée) qui ouvre chaque mode. */
export const OPENED_BY = Object.freeze({ endless: 'riffbec-boss', daily: 'boulonbat-boss' });

/** Décidé une seule fois, avant la première partie sur cette version. */
function isVeteran() {
    try {
        const known = localStorage.getItem(STORAGE_KEYS.veteran);
        if (known !== null) return known === '1';
        const veteran = loadRoundsStarted() > 0;
        localStorage.setItem(STORAGE_KEYS.veteran, veteran ? '1' : '0');
        return veteran;
    } catch {
        noteStorageWriteFailure();
        return false;
    }
}

/** @param {'endless' | 'daily'} mode */
export function isModeOpen(mode) {
    // Le lien d'un ami mène droit à la partie à battre.
    if (isVeteran() || getRival()) return true;
    const { gagnes, passees } = lireProgression();
    return [...gagnes, ...passees].includes(OPENED_BY[mode]);
}

export function isStoryStarted() {
    return lireProgression().vue;
}

/** Lieu de la prochaine épreuve de l'histoire, ou rien avant le début et après la fin. */
export function storyStep() {
    const { vue, gagnes, passees } = lireProgression();
    const next = NIVEAUX.find(({ id }) => ![...gagnes, ...passees].includes(id));
    if (!vue || !next) return '';
    return next.relais ? next.titre : MONDES[next.monde].lieu;
}
