import { t } from '../../i18n.js';
import { DIFFICULTY } from '../../config.js';
import {
    bindAccessibilityAction,
    announceAccessibility,
    hideAllAccessibilityControls,
    setAccessibilityControlLabel,
    setAccessibilityControlVisible,
} from './uiDomAccessibilityControls.js';
import {
    dailyChallengeHint,
    difficultyA11yLabel,
    optionsAccessibilityLabel,
    restartHintForMode,
} from '../../device.js';
import { menuPageControls } from '../../menuPage.js';
import { openEndless, openMenuPage } from '../menu/uiMenuPages.js';
import { GAME_OVER_CONTROL_KEYS, MENU_CONTROL_KEYS } from './uiDomAccessibilityDefs.js';
import { syncAndFocusAccessibilityLayer } from './uiDomAccessibilityLayer.js';
import { bindMenuAccessibilityFocusVisuals } from './uiDomAccessibilityFocusVisuals.js';
import { syncMenuToggleAccessibility } from './uiDomAccessibilityMenuToggles.js';

export {
    setScoresPanelAccessibility,
    setSkinsPanelAccessibility,
    bindSkinsAccessibility,
    setOptionsPanelAccessibility,
    bindOptionsAccessibility,
    bindScoresAccessibility,
} from './uiDomAccessibilityPanelFlows.js';

/** @param {import('../../sceneTypes.js').SceneContext} scene */
export function setupMenuAccessibility(scene) {
    bindAccessibilityAction('menuStart', () => scene.handlePrimaryAction());
    bindAccessibilityAction('menuAdventure', () => scene.launchAdventure());
    bindAccessibilityAction('menuEndless', () => openEndless(scene));
    bindAccessibilityAction('menuBird', () => openEndless(scene, true));
    bindAccessibilityAction('menuBack', () => openMenuPage(scene, 'home'));
    bindAccessibilityAction('menuDaily', () => scene.launchDailyChallenge());
    bindAccessibilityAction('menuScores', () => scene.ui.toggleMenuScoresPanel());
    bindAccessibilityAction('menuOptions', () => scene.ui.toggleMenuOptionsPanel());
    bindAccessibilityAction('menuSkins', () => scene.ui.toggleMenuSkinsPanel());
    bindAccessibilityAction('menuDiffEasy', () => scene.changeDifficulty(DIFFICULTY.EASY));
    bindAccessibilityAction('menuDiffNormal', () => scene.changeDifficulty(DIFFICULTY.NORMAL));
    bindAccessibilityAction('menuDiffHard', () => scene.changeDifficulty(DIFFICULTY.HARD));
    setAccessibilityControlLabel('menuDaily', dailyChallengeHint());
    setAccessibilityControlLabel('menuOptions', optionsAccessibilityLabel());
    setAccessibilityControlLabel('menuDiffEasy', difficultyA11yLabel('easy'));
    setAccessibilityControlLabel('menuDiffNormal', difficultyA11yLabel('normal'));
    setAccessibilityControlLabel('menuDiffHard', difficultyA11yLabel('hard'));
    const shown = new Set(menuPageControls());
    for (const key of MENU_CONTROL_KEYS) {
        setAccessibilityControlVisible(
            /** @type {keyof import('./uiDomAccessibilityDefs.js').CONTROL_DEFS} */ (key),
            shown.has(key)
        );
    }
    syncMenuToggleAccessibility(scene);
    bindMenuAccessibilityFocusVisuals(scene.ui);
    syncAndFocusAccessibilityLayer(scene.game);
}

/** @param {import('../../sceneTypes.js').SceneContext} scene @param {{ score: number, isDaily?: boolean }} opts */
export function setupGameOverAccessibility(scene, { score, isDaily = false }) {
    hideAllAccessibilityControls();
    bindAccessibilityAction('gameOverRestart', () => scene.handlePrimaryAction());
    bindAccessibilityAction('gameOverMenu', () => scene.returnToMenu());
    for (const key of GAME_OVER_CONTROL_KEYS) {
        setAccessibilityControlVisible(
            /** @type {keyof import('./uiDomAccessibilityDefs.js').CONTROL_DEFS} */ (key),
            true
        );
    }
    setAccessibilityControlLabel('gameOverRestart', restartHintForMode(isDaily));
    syncAndFocusAccessibilityLayer(scene.game);
    const mode = isDaily ? t('défi du jour') : t('partie');
    announceAccessibility(
        t('Partie terminée. Score {score}. {mode}. Rejouer ou retour au menu.', { score, mode })
    );
}
