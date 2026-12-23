import { t } from './i18n.js';
import { DIFFICULTY, GAME_CONFIG } from './config.js';
import { isBirdFound } from './hiddenBird.js';
import { getSkin, SKIN_IDS } from './skins/index.js';
import { getSkinPattern } from './skinPatterns.js';
import { isDailyCompletedToday } from './dailyChallengeProgress.js';

export function getDailyChallengeCode(date = new Date()) {
    const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
        hash = (hash * 31 + key.charCodeAt(i)) % 10000;
    }
    return String(hash).padStart(4, '0');
}

export function getDailyChallengeSeed(date = new Date()) {
    const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

/** Skin imposé du jour (aperçu même si verrouillé en classique). */
export function getDailyChallengeSkin(date = new Date()) {
    const seed = getDailyChallengeSeed(date);
    return SKIN_IDS[seed % SKIN_IDS.length];
}

const BASE_DAILY_GOALS = Object.freeze({
    [DIFFICULTY.EASY]: 12,
    [DIFFICULTY.NORMAL]: 19,
    [DIFFICULTY.HARD]: 28,
});

/** Objectif de score selon difficulté + pattern du skin du jour. */
export function getDailyChallengeGoal(difficulty, date = new Date()) {
    const skinId = getDailyChallengeSkin(date);
    const base = BASE_DAILY_GOALS[difficulty] ?? BASE_DAILY_GOALS[DIFFICULTY.NORMAL];
    return base + (getSkinPattern(skinId).goalOffset ?? 0);
}

/**
 * @param {string} difficulty
 * @param {Date} [date]
 * @returns {{ code: string, skinId: string, skinLabel: string, goal: number, patternTag: string, completed: boolean }}
 */
export function getDailyChallengeSummary(difficulty, date = new Date()) {
    const skinId = getDailyChallengeSkin(date);
    const skin = getSkin(skinId);
    const pattern = getSkinPattern(skinId);
    return {
        code: getDailyChallengeCode(date),
        skinId,
        skinLabel: isBirdFound() ? skin.label : getSkin('riffbec').label,
        goal: getDailyChallengeGoal(difficulty, date),
        patternTag: pattern.tagline,
        completed: isDailyCompletedToday(date),
    };
}

export function formatDailyMenuButtonLabel(difficulty, date = new Date()) {
    const s = getDailyChallengeSummary(difficulty, date);
    const done = s.completed ? ' ✓' : '';
    return `${t('Défi du jour')}${done}`;
}

export function formatDailyMenuSubtitle(difficulty, date = new Date()) {
    const s = getDailyChallengeSummary(difficulty, date);
    const diff = GAME_CONFIG.difficultyLabels[difficulty] ?? difficulty;
    return t('{skin} · {pattern} · {goal} pts ({difficulty})', {
        skin: s.skinLabel,
        pattern: s.patternTag,
        goal: s.goal,
        difficulty: diff,
    });
}

/** L'oiseau et son effet sont déjà affichés au-dessus du score. @param {number} goal */
export function formatDailyStartBanner(goal) {
    return t('OBJECTIF : {goal} pts', { goal });
}

export function formatDailyHudLabel(score, goal) {
    return t('DÉFI · {score}/{goal}', { score, goal });
}
