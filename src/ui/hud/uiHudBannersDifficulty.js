import { t } from '../../i18n.js';
import { GAME_CONFIG } from '../../config.js';
import { formatDailyStartBanner } from '../../dailyChallenge.js';
import { DESIGN_TOKENS, hexVersPhaser, hudBannerFill, hudTextStyle } from '../../designTokens.js';
import { hapticMedium } from '../../haptics.js';
import {
    FONT_SIZE_BODY,
    FONT_SIZE_CHROME,
    FONT_SIZE_EMPHASIS,
    FONT_SIZE_HINT,
    FONT_SIZE_SMALL,
} from '../shared/uiLayoutConstants.js';
import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import { showFlash, showTransientBanner } from './uiHudBannerCore.js';

export function showRecordBroken(ui) {
    hapticMedium();
    showTransientBanner(
        ui,
        '_recordBanner',
        t('NOUVEAU RECORD !'),
        hudTextStyle({
            fontSize: FONT_SIZE_EMPHASIS,
            fill: DESIGN_TOKENS.accent,
            fontStyle: 'bold',
        }),
        18
    );
}

export function showDifficultyEscalation(ui) {
    hapticMedium();
    showTransientBanner(
        ui,
        '_escalationBanner',
        t('PASSAGES RESSERRÉS'),
        hudTextStyle({
            fontSize: FONT_SIZE_HINT,
            fill: hudBannerFill('bannerEscalation'),
            fontStyle: 'bold',
        })
    );
    showFlash(ui, hexVersPhaser(DESIGN_TOKENS.bannerEscalation), 0.22);
}

export function showScoreStreak(ui, score) {
    hapticMedium();
    const labels = {
        15: t('EN FEU !'),
        30: t('INCROYABLE !'),
        40: t('LÉGENDE !'),
        50: t('MAÎTRE !'),
    };
    const label = labels[score] ?? t('SÉRIE ×{score}', { score });
    showTransientBanner(
        ui,
        '_streakBanner',
        label,
        hudTextStyle({
            fontSize: FONT_SIZE_CHROME,
            fill: hudBannerFill('bannerStreak'),
            fontStyle: 'bold',
        })
    );
}

/** @param {import('../core/ui.js').UI} ui @param {number} goal */
export function showDailyGoalBrief(ui, goal) {
    showTransientBanner(
        ui,
        '_dailyBriefBanner',
        formatDailyStartBanner(goal),
        hudTextStyle({
            fontSize: FONT_SIZE_BODY,
            fill: hudBannerFill('badgeDaily'),
            fontStyle: 'bold',
        })
    );
}

/** @param {import('../core/ui.js').UI} ui @param {number} score */
export function showRivalGoal(ui, score) {
    showTransientBanner(
        ui,
        '_rivalGoalBanner',
        t('À BATTRE : {score} pts', { score }),
        hudTextStyle({
            fontSize: FONT_SIZE_BODY,
            fill: hudBannerFill('bannerStreak'),
            fontStyle: 'bold',
        })
    );
}

/** @param {import('../core/ui.js').UI} ui */
export function showRivalBeaten(ui) {
    hapticMedium();
    const text = t('AMI BATTU !');
    announceAccessibility(text);
    showTransientBanner(
        ui,
        '_rivalBeatenBanner',
        text,
        hudTextStyle({
            fontSize: FONT_SIZE_EMPHASIS,
            fill: DESIGN_TOKENS.bannerSuccess,
            fontStyle: 'bold',
        })
    );
}

export function showSpeedBoostPreview(ui) {
    const at = GAME_CONFIG.round.speedBoostEvery;
    const speedPct = Math.round(GAME_CONFIG.round.speedBoostPercent * 100);
    showTransientBanner(
        ui,
        '_speedBoostPreviewBanner',
        t('VITESSE +{pct} % à {at} points', { pct: speedPct, at }),
        hudTextStyle({
            fontSize: FONT_SIZE_SMALL,
            fill: hudBannerFill('bannerStreak'),
            fontStyle: 'bold',
        })
    );
}

export function showDifficultyEscalationPreview(ui) {
    const at = GAME_CONFIG.round.gapTightenAfterScore;
    showTransientBanner(
        ui,
        '_escalationPreviewBanner',
        t('Passages plus étroits à {at} points', { at }),
        hudTextStyle({
            fontSize: FONT_SIZE_SMALL,
            fill: hudBannerFill('accentGap'),
            fontStyle: 'bold',
        })
    );
}
