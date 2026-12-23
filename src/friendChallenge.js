/**
 * Défi entre amis, sans serveur : le lien partagé contient le score à battre.
 * `?score=23&mode=normal`, plus `hardcore=1` ou `defi=4821` (code du défi du jour).
 */
import { GAME_CONFIG } from './config.js';
import { getDailyChallengeCode } from './dailyChallenge.js';
import { t } from './i18n.js';

const MAX_SCORE = 9999;

/** @typedef {{ score: number, difficulty: string, hardcore: boolean, daily: boolean }} Rival */

/** Le lien vient de l'extérieur : tout ce qui n'est pas attendu est refusé. @param {string} search */
export function parseRival(search, today = new Date()) {
    const params = new URLSearchParams(search);
    const rawScore = params.get('score') ?? '';
    const difficulty = params.get('mode') ?? '';
    const code = params.get('defi');
    if (!/^\d{1,4}$/.test(rawScore)) return null;
    const score = Number(rawScore);
    if (score < 1 || score > MAX_SCORE) return null;
    if (!Object.hasOwn(GAME_CONFIG.difficultyLabels, difficulty)) return null;
    // Le parcours du défi change chaque jour : un ancien lien n'est plus comparable.
    if (code !== null && code !== getDailyChallengeCode(today)) return null;
    const daily = code !== null;
    return { score, difficulty, daily, hardcore: !daily && params.get('hardcore') === '1' };
}

/** @type {Rival | null} */
let rival = typeof location === 'undefined' ? null : parseRival(location.search);
let beaten = false;

export function getRival() {
    return rival;
}

/** Tests uniquement. @param {Rival | null} next */
export function setRivalForTests(next) {
    rival = next;
    beaten = false;
}

/**
 * @param {string} baseUrl
 * @param {import('./shareScore.js').SharedRound} round
 */
export function buildChallengeUrl(baseUrl, { score, dailyGoal, difficulty, hardcore }) {
    if (score < 1 || score > MAX_SCORE) return baseUrl;
    const params = new URLSearchParams({ score: String(score), mode: difficulty });
    if (dailyGoal > 0) params.set('defi', getDailyChallengeCode());
    else if (hardcore) params.set('hardcore', '1');
    return `${baseUrl}?${params}`;
}

/** La partie en cours se joue-t-elle dans les mêmes conditions que celle de l'ami ? */
export function isRivalRound(scene) {
    if (!rival || scene.trainingMode || scene.difficulty !== rival.difficulty) return false;
    if (rival.daily) return scene.playMode === 'daily';
    return scene.playMode !== 'daily' && Boolean(scene.hardcoreMode) === rival.hardcore;
}

/** Vrai une seule fois, au point qui dépasse l'ami. */
export function takeRivalVictory(scene, score) {
    if (beaten || !isRivalRound(scene) || score <= rival.score) return false;
    beaten = true;
    return true;
}

/** Ligne du menu, ou `null` sans défi en cours. */
export function rivalMenuHint() {
    if (!rival) return null;
    if (beaten) return t('Ami battu ! Partage ton score');
    if (rival.daily) return t('Défi du jour : bats ton ami, {score} pts', { score: rival.score });
    const label = GAME_CONFIG.difficultyLabels[rival.difficulty].toLowerCase();
    return t('Bats ton ami : {score} pts ({mode})', {
        score: rival.score,
        mode: rival.hardcore ? `hardcore ${label}` : label,
    });
}
