import { buildMuteControls } from './uiMenuOptionsMute.js';
import { buildHapticsControls } from './uiMenuOptionsHaptics.js';
import { buildLanguageControl, buildMusicControl } from './uiMenuOptionsExtras.js';
import { UI_LAYOUT } from '../shared/uiLayout.js';
import { beginOptionsSection } from './uiMenuOptionsSection.js';
import { buildModeControls } from './uiMenuOptionsModes.js';

/** @param {import('../core/ui.js').UI} ui @param {import('phaser').GameObjects.GameObject[]} elements */
export function buildSettingsSection(ui, _elements) {
    const panel = UI_LAYOUT.optionsPanel;
    const { add } = beginOptionsSection(ui, ui.scene, '_optionsSettingsElements');
    buildMuteControls(ui, add, panel.settingsMute);
    buildMusicControl(ui, add, panel.settingsMusic);
    buildHapticsControls(ui, add, panel.settingsHaptics);
    buildLanguageControl(ui, add, panel.settingsLanguage);
    buildModeControls(ui, add, panel);
}
