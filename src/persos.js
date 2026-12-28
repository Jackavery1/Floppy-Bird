/** Les personnages de la partie libre : ceux de l'aventure, puis Maestro, puis Floppy. */
import { getRival } from './friendChallenge.js';
import { HERO_LOOK, isBirdFound } from './hiddenBird.js';
import { loadHighScore } from './highScores.js';
import { MONDES } from './legacy/niveaux.js';
import { lireProgression } from './legacy/progression.js';
import { loadLastBirdSkin, loadSelectedSkin } from './metaStorage.js';
import { applySelectedSkin } from './skins/skinSelection.js';
import { noteStorageWriteFailure } from './storageFail.js';
import { STORAGE_KEYS } from './storageKeys.js';

/** @typedef {keyof typeof MONDES | 'maestro' | 'floppy'} Perso */

export const PERSOS = Object.freeze([...Object.keys(MONDES), 'maestro', 'floppy']);

/** Riffbec et Floppy volent entre les amplis, avec les règles d'origine ; les autres, chez eux. */
export const estClassique = (perso) => perso === HERO_LOOK || perso === 'floppy';

export const nomDe = (perso) =>
    perso === 'floppy' ? 'Floppy' : perso === 'maestro' ? 'Maestro' : MONDES[perso].nom;

/** On joue librement avec qui l'on a déjà fait voler. @param {string} perso */
export function estDisponible(perso) {
    if (perso === HERO_LOOK) return true;
    if (perso === 'floppy') return isBirdFound();
    const { gagnes, passees } = lireProgression();
    const faites = [...gagnes, ...passees];
    if (perso === 'maestro') return faites.includes('final');
    return faites.some((id) => id.startsWith(`${perso}-`));
}

export const persosDisponibles = () => PERSOS.filter(estDisponible);

/** Le lien d'un ami se joue avec les règles d'origine, sauf si l'on change soi-même. */
let choisiIci = false;

/** @returns {string} */
export function persoChoisi() {
    const classique = loadSelectedSkin() === HERO_LOOK || !isBirdFound() ? HERO_LOOK : 'floppy';
    if (getRival() && !choisiIci) return classique;
    try {
        const garde = localStorage.getItem(STORAGE_KEYS.perso);
        if (garde && !estClassique(garde) && PERSOS.includes(garde) && estDisponible(garde))
            return garde;
    } catch {
        /* le choix par défaut convient */
    }
    return classique;
}

/** @param {any} scene @param {string} perso @param {string} [apparence] pour Floppy seulement */
export function choisirPerso(scene, perso, apparence = loadLastBirdSkin()) {
    choisiIci = true;
    if (estClassique(perso))
        applySelectedSkin(
            scene,
            perso === 'floppy' ? apparence : isBirdFound() ? HERO_LOOK : 'classic'
        );
    try {
        localStorage.setItem(STORAGE_KEYS.perso, perso);
    } catch {
        noteStorageWriteFailure();
    }
}

/** Le voisin dans la liste de ceux qu'on a. @param {number} pas */
export function persoVoisin(pas) {
    const liste = persosDisponibles();
    const place = Math.max(0, liste.indexOf(persoChoisi()));
    return liste[(place + pas + liste.length) % liste.length];
}

/** Où sont rangés ses scores. Riffbec et Floppy ont les mêmes règles, donc le même tableau. */
export function tableauLocal(perso) {
    if (perso === HERO_LOOK) return null;
    return perso === 'floppy' ? loadLastBirdSkin() : `perso-${perso}`;
}

export const recordDe = (perso, difficulte, hardcore) =>
    loadHighScore(difficulte, hardcore, tableauLocal(perso));
