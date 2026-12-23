import { GAME_CONFIG } from './config.js';
import { getDailyChallengeCode } from './dailyChallenge.js';
import { buildChallengeUrl } from './friendChallenge.js';
import { t } from './i18n.js';

/** Adresse du site qui héberge le jeu, sans paramètres. */
const gameUrl = () => new URL('./', location.href).href.split(/[?#]/)[0];

/**
 * @typedef {{ score: number, dailyGoal: number, difficulty: string, hardcore: boolean }} SharedRound
 */

/** @param {SharedRound} round */
export function buildShareText({ score, dailyGoal, difficulty, hardcore }) {
    if (dailyGoal > 0) {
        return t('Défi du jour #{code} de Décibec: Legacy : {score}/{goal}. À toi !', {
            code: getDailyChallengeCode(),
            score,
            goal: dailyGoal,
        });
    }
    const label = (GAME_CONFIG.difficultyLabels[difficulty] ?? '').toLowerCase();
    return t('J’ai fait {score} à Décibec: Legacy ({mode}). Tu fais mieux ?', {
        score,
        mode: hardcore ? `hardcore ${label}` : label,
    });
}

let sharing = false;

/**
 * Feuille de partage du téléphone, sinon copie dans le presse-papiers.
 * Un toucher déclenche le canvas puis le bouton d'accessibilité : un seul partage part.
 * @param {SharedRound} round
 * @returns {Promise<'shared' | 'copied' | 'failed' | 'busy'>}
 */
export async function shareRound(round, nav = navigator) {
    if (sharing) return 'busy';
    sharing = true;
    const text = buildShareText(round);
    const url = buildChallengeUrl(gameUrl(), round);
    try {
        if (nav.share) {
            await nav.share({ title: 'Décibec: Legacy', text, url });
            return 'shared';
        }
        await nav.clipboard.writeText(`${text} ${url}`);
        return 'copied';
    } catch {
        return 'failed';
    } finally {
        setTimeout(() => {
            sharing = false;
        }, 600);
    }
}
