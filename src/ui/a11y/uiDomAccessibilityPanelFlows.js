import { getMenuPage, menuPageControls } from '../../menuPage.js';
import { t } from '../../i18n.js';
import { GAME_STATE } from '../../gameState.js';
import {
    announceAccessibility,
    bindAccessibilityAction,
    setAccessibilityControlLabel,
    setAccessibilityControlVisible,
    syncOptionsTabAccessibility,
} from './uiDomAccessibilityControls.js';
import { hardcoreHint, trainingHint, trainingSpeedLabel } from '../../device.js';
import { CONTROL_DEFS, MENU_CONTROL_KEYS, OPTIONS_CONTROL_KEYS } from './uiDomAccessibilityDefs.js';
import {
    syncAccessibilityLayer,
    syncAndFocusAccessibilityLayer,
} from './uiDomAccessibilityLayer.js';
import { bindOptionsAccessibilityFocusVisuals } from './uiDomAccessibilityFocusVisuals.js';
import { setOptionsTab } from '../menu/uiMenuOptionsTabs.js';
import { syncMenuToggleAccessibility } from './uiDomAccessibilityMenuToggles.js';
import { visibleControls } from './uiDomAccessibilityState.js';

/** @param {import('../../sceneTypes.js').SceneContext} scene @param {boolean} panelOpen */
function shouldShowMenuControls(scene, panelOpen) {
    return !panelOpen && scene?.state === GAME_STATE.MENU;
}

/** @param {readonly string[]} keys */
function isAnyControlVisible(keys) {
    return keys.some((key) => {
        const id = CONTROL_DEFS[/** @type {keyof typeof CONTROL_DEFS} */ (key)]?.id;
        return id ? visibleControls.has(id) : false;
    });
}

function hideAllSubPanelControls() {
    for (const key of OPTIONS_CONTROL_KEYS) {
        setAccessibilityControlVisible(
            /** @type {keyof import('./uiDomAccessibilityDefs.js').CONTROL_DEFS} */ (key),
            false
        );
    }
}

const ENDLESS_OPTIONS = new Set(['menuTraining', 'menuTrainingSpeed', 'menuHardcore']);

/** @param {import('../../sceneTypes.js').SceneContext} scene @param {boolean} open */
export function setOptionsPanelAccessibility(scene, open) {
    const wasOpen = isAnyControlVisible(OPTIONS_CONTROL_KEYS);
    const showMenu = shouldShowMenuControls(scene, open);
    for (const key of MENU_CONTROL_KEYS) {
        setAccessibilityControlVisible(
            /** @type {keyof import('./uiDomAccessibilityDefs.js').CONTROL_DEFS} */ (key),
            showMenu && menuPageControls().includes(key)
        );
    }
    hideAllSubPanelControls();
    for (const key of OPTIONS_CONTROL_KEYS) {
        setAccessibilityControlVisible(
            /** @type {keyof import('./uiDomAccessibilityDefs.js').CONTROL_DEFS} */ (key),
            open && (getMenuPage() === 'endless' || !ENDLESS_OPTIONS.has(key))
        );
    }
    if (open) {
        setAccessibilityControlLabel('menuTraining', trainingHint());
        setAccessibilityControlLabel('menuHardcore', hardcoreHint());
        setAccessibilityControlLabel(
            'menuTrainingSpeed',
            trainingSpeedLabel(scene.trainingTimeScale ?? 0.8)
        );
        syncMenuToggleAccessibility(scene);
        syncOptionsTabAccessibility(scene.ui);
        announceAccessibility(t('Panneau options ouvert'));
        syncAndFocusAccessibilityLayer(scene.game);
    } else {
        if (wasOpen) announceAccessibility(t('Panneau options fermé'));
        syncAccessibilityLayer(scene.game);
    }
}

/** @param {import('../../sceneTypes.js').SceneContext} scene */
export function bindOptionsAccessibility(scene) {
    bindAccessibilityAction('menuOptionsTabControls', () => setOptionsTab(scene.ui, 'controls'));
    bindAccessibilityAction('menuOptionsTabPreferences', () =>
        setOptionsTab(scene.ui, 'preferences')
    );
    bindAccessibilityAction('menuTraining', () => scene.toggleTraining());
    bindAccessibilityAction('menuTrainingSpeed', () => scene.cycleTrainingSpeed());
    bindAccessibilityAction('menuHardcore', () => scene.toggleHardcore());
    bindAccessibilityAction('menuOptionsClose', () => scene.ui.toggleMenuOptionsPanel());
    bindOptionsAccessibilityFocusVisuals(scene.ui);
}
