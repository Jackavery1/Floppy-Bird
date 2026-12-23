export { createScoreDisplay, showInGameScore, updateScore } from './uiHudScore.js';

import { destroyInGameControls } from './uiHudControls.js';

export { createInGameControls, destroyInGameControls } from './uiHudControls.js';

export {
    showRecordBroken,
    showDailyGoalBrief,
    showDailyGoalReached,
    showDifficultyEscalation,
    showScoreStreak,
    showRivalGoal,
    showRivalBeaten,
    showSpeedBoostPreview,
    showDifficultyEscalationPreview,
    showFlash,
    showGameOverLoading,
    hideGameOverLoading,
} from './uiHudBanners.js';

export {
    showJumpTutorial,
    showGapTutorial,
    showScoreTutorial,
    showHardcoreTutorial,
    dismissHardcoreTutorial,
    showTrainingTutorial,
    dismissTrainingTutorial,
    dismissJumpTutorial,
    dismissGameplayTutorial,
} from './uiHudTutorial.js';

/** @param {import('../core/ui.js').UI} ui */
export function hideInGameScore(ui) {
    if (ui.scoreText) {
        ui.scoreText.setVisible(false);
    }
    if (ui._scoreTextShadow) {
        ui._scoreTextShadow.setVisible(false);
    }
    destroyInGameControls(ui);
}
