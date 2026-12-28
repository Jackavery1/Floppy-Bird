/**
 * API domaine des records — couche entre l’UI / la scène et le stockage local.
 * Les modules UI importent ici, pas `storage.js` directement.
 */
import { DIFFICULTY_ORDER } from './config.js';
import { MONDES } from './legacy/niveaux.js';
import { loadHighScore as loadHighScoreFromStorage, saveHighScore } from './storage.js';

export { loadHighScoreFromStorage as loadHighScore, saveHighScore };

/** Riffbec et Floppy partagent le tableau d'origine ; les autres personnages ont le leur. */
const TABLEAUX = [null, ...[...Object.keys(MONDES), 'maestro'].map((perso) => `perso-${perso}`)];

/** Meilleur score, avec n'importe quel personnage. @param {string} difficulty @param {boolean} hardcore */
export const loadBestScore = (difficulty, hardcore) =>
    Math.max(...TABLEAUX.map((id) => loadHighScoreFromStorage(difficulty, hardcore, id)));

/** Meilleur score classique toutes difficultés confondues. */
export const loadBestScoreAny = () =>
    Math.max(...DIFFICULTY_ORDER.map((difficulty) => loadBestScore(difficulty, false)));

/** Meilleur score hardcore toutes difficultés confondues. */
export const loadBestHardcoreScore = () =>
    Math.max(...DIFFICULTY_ORDER.map((difficulty) => loadBestScore(difficulty, true)));
