import { t } from '../../i18n.js';
import { GAME_CONFIG } from '../../config.js';
import {
    DESIGN_TOKENS,
    menuTextStyle,
    panelChromeTextStyle,
    hexVersPhaser,
} from '../../designTokens.js';
import { sceneTween } from '../../motion.js';
import { isCoarsePointer, pauseResumeHint, menuHint } from '../../device.js';
import { bindAccessibilityAction } from '../a11y/uiDomAccessibilityControls.js';
import { syncAccessibilityLayer } from '../a11y/uiDomAccessibilityLayer.js';
import { buildPanelPillButton } from '../menu/uiMenuPanelChrome.js';
import {
    addCenteredText,
    DEPTH,
    FONT_SIZE_HINT,
    FONT_SIZE_SCORE,
    FONT_SIZE_TITLE,
    FONT_TITLE,
    MENU_BTN_COLOR,
    MENU_BTN_HOVER,
    MIN_CTA_TOUCH,
    UI_LAYOUT,
} from '../shared/uiLayout.js';

const PAUSE_BTN_STROKE = hexVersPhaser(DESIGN_TOKENS.contourMenu);

/**
 * @param {import('phaser').Scene} scene
 * @param {import('phaser').GameObjects.GameObject[]} elements
 * @param {{ cy: number, label: string, focusKey: 'pauseResume' | 'pauseMenu', onAction: () => void }} cfg
 */
function buildPauseActionButton(scene, elements, { cy, label, focusKey, onAction }) {
    return buildPanelPillButton(scene, elements, {
        cx: GAME_CONFIG.centerX,
        cy,
        width: UI_LAYOUT.pause.btnW,
        height: MIN_CTA_TOUCH,
        depth: DEPTH.PAUSE_BTN,
        color: MENU_BTN_COLOR,
        stroke: PAUSE_BTN_STROKE,
        hoverColor: MENU_BTN_HOVER,
        labelText: label,
        labelStroke: DESIGN_TOKENS.contourMenu,
        labelStyle: panelChromeTextStyle({
            fontSize: FONT_SIZE_HINT,
            fill: DESIGN_TOKENS.texteMenu,
        }),
        focusKey,
        onToggle: onAction,
    });
}

/** Chiffre du décompte de reprise ; `null` l'efface. @param {import('./ui.js').UI} ui @param {number | null} count */
export function showResumeCount(ui, count) {
    ui._resumeCount?.destroy();
    ui._resumeCount = null;
    if (count === null) return;
    ui._resumeCount = addCenteredText(
        ui.scene,
        GAME_CONFIG.centerX,
        UI_LAYOUT.pause.title,
        String(count),
        menuTextStyle({
            fontFamily: FONT_TITLE,
            fontSize: FONT_SIZE_SCORE,
            fill: DESIGN_TOKENS.texteMenu,
            fontStyle: 'normal',
        }),
        DEPTH.PAUSE_TITLE
    );
    sceneTween(ui.scene, {
        targets: ui._resumeCount,
        scaleX: { from: 1.6, to: 1 },
        scaleY: { from: 1.6, to: 1 },
        duration: 220,
        ease: 'Back.easeOut',
    });
}

export function showPause(ui, { onResume, onMenu }) {
    const { pause } = UI_LAYOUT;
    const overlay = ui.createOverlay(0.65, DEPTH.PAUSE_OVERLAY);
    const elements = [overlay];

    const pauseTitle = addCenteredText(
        ui.scene,
        GAME_CONFIG.centerX,
        pause.title,
        t('PAUSE'),
        menuTextStyle({
            fontFamily: FONT_TITLE,
            fontSize: FONT_SIZE_TITLE,
            fill: DESIGN_TOKENS.texteMenu,
            fontStyle: 'normal',
        }),
        DEPTH.PAUSE_TITLE
    );
    elements.push(pauseTitle);

    // Au doigt, les deux boutons suffisent : l'aide ne sert qu'au clavier.
    if (!isCoarsePointer()) {
        const pauseHint = addCenteredText(
            ui.scene,
            GAME_CONFIG.centerX,
            pause.hint,
            `${pauseResumeHint()} · ${menuHint()}`,
            menuTextStyle({ fontSize: FONT_SIZE_HINT, fill: DESIGN_TOKENS.texteClair }),
            DEPTH.PAUSE_TITLE
        );
        elements.push(pauseHint);
    }

    buildPauseActionButton(ui.scene, elements, {
        cy: pause.resumeBtn,
        label: t('REPRENDRE'),
        focusKey: 'pauseResume',
        onAction: onResume,
    });
    buildPauseActionButton(ui.scene, elements, {
        cy: pause.menuBtn,
        label: t('MENU'),
        focusKey: 'pauseMenu',
        onAction: onMenu,
    });

    bindAccessibilityAction('pauseResume', onResume);
    bindAccessibilityAction('pauseMenu', onMenu);
    syncAccessibilityLayer(ui.scene.game);

    return { elements };
}
