import { destroyInGameControls } from '../hud/uiHud.js';
import { syncMenuChromeVisibility } from './uiMenuPanel.js';
import { setOptionsContentVisible } from './uiMenuOptionsContent.js';
import { setMenuOptionsOpen, teardownOptionsPanel } from './uiMenuOptions.js';
import { setOptionsPanelAccessibility } from '../a11y/uiDomAccessibilityPanelFlows.js';

/** @param {import('../core/ui.js').UI} ui */
function resetMenuPanelRefs(ui) {
    ui._optionsPanelRoot = null;
    ui._optionsChromeElements = [];
    ui._optionsPanelElements = [];
    ui._optionsControlsElements = [];
    ui._optionsSettingsElements = [];
}

/** @param {import('../core/ui.js').UI} ui */
function resetMenuPanelFlags(ui) {
    ui._optionsOpen = false;
    ui._optionsActiveTab = 'preferences';
}

/** @param {import('../core/ui.js').UI} ui */
function ensureMenuActionRowVisible(ui) {
    if (ui._optionsOpen) return;
    syncMenuChromeVisibility(ui);
    for (const el of [
        ui._optionsBtnBg,
        ui._optionsBtnLabel,
        ui._optionsBtnHit,
        ui._scoresBtnBg,
        ui._scoresBtnLabel,
        ui._scoresBtnHit,
    ])
        el?.setAlpha?.(1);
}

/** @param {import('../core/ui.js').UI} ui @param {{ force?: boolean }} [opts] */
export function closeAllMenuPanels(ui, opts = {}) {
    const panelOpts = opts.force ? { force: true } : undefined;
    if (opts.force) setOptionsContentVisible(ui, false);
    setMenuOptionsOpen(ui, false, panelOpts);
}

/** Réinitialise flags panneaux, options et a11y avant rebuild du menu principal. */
export function prepareMenuRebuild(ui) {
    resetMenuPanelFlags(ui);
    teardownOptionsPanel(ui);
    const scene = ui.scene;
    if (scene) {
        setOptionsPanelAccessibility(scene, false);
    }
    for (const key of ['menu', 'pause', 'gameOver']) {
        ui.clearOverlay(key);
    }
    resetMenuPanelRefs(ui);
    destroyInGameControls(ui);
    if (ui._startText?.scene?.tweens) {
        ui.scene.tweens.killTweensOf(ui._startText);
    }
    ui._restartBtnGraphics = null;
    ui._restartBtnText = null;
    ui._menuBtnGraphics = null;
}

export { ensureMenuActionRowVisible };
