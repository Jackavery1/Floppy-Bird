import { t } from './i18n.js';
import { GAME_CONFIG } from './config.js';

/** Libellé « meilleur score » partagé menu / game over (évite import GO → menu). */
export function bestScoreLabel(difficulty, hardcoreMode) {
    const diff = GAME_CONFIG.difficultyLabels[difficulty] ?? '';
    return hardcoreMode
        ? t('MEILLEUR HARDCORE ({difficulty})', { difficulty: diff })
        : t('MEILLEUR ({difficulty})', { difficulty: diff });
}
