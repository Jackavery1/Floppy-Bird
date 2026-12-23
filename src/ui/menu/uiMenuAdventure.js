import { GAME_CONFIG } from '../../config.js';
import { DESIGN_TOKENS, hexVersPhaser } from '../../designTokens.js';
import { t } from '../../i18n.js';
import { DEPTH } from '../shared/uiLayout.js';
import { buildMenuToggleButton } from './uiMenuPanel.js';

/** Bouton du mode aventure, sous le titre. */
export function buildMenuAdventure(ui, elements, layout) {
    const button = buildMenuToggleButton(ui.scene, elements, {
        cx: GAME_CONFIG.centerX,
        cy: layout.adventureBtn,
        width: 228,
        depth: DEPTH.MENU_BTN_BG,
        color: hexVersPhaser(DESIGN_TOKENS.boutonAventure),
        stroke: hexVersPhaser(DESIGN_TOKENS.boutonAventureStroke),
        hoverColor: hexVersPhaser(DESIGN_TOKENS.boutonAventureHover),
        labelText: t('AVENTURE : LEGACY'),
        labelStroke: DESIGN_TOKENS.contourAventure,
        rounded: true,
        focusKey: 'menuAdventure',
        activateOn: 'pointerup',
        onToggle: () => ui.scene.launchAdventure(),
    });
    ui._adventureElements = [button.bg, button.label, button.hit];
}
