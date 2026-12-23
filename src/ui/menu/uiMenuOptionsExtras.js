import { hasMusic, isMusicEnabled, toggleMusic } from '../../audio.js';
import { DESIGN_TOKENS, menuTextStyle } from '../../designTokens.js';
import { cycleLanguage, getLanguage, LANGUAGES, t } from '../../i18n.js';
import {
    announceAccessibility,
    bindAccessibilityAction,
    bindUnifiedInteractiveFocus,
    setAccessibilityControlLabel,
} from '../a11y/uiDomAccessibilityControls.js';
import {
    addCenteredText,
    DEPTH,
    FONT_SIZE_HINT,
    MIN_TOUCH,
    stopUiEvent,
} from '../shared/uiLayout.js';
import { GAME_CONFIG } from '../../config.js';

/**
 * Ligne de réglage : un texte centré, toute la largeur tactile.
 * @param {import('../core/ui.js').UI} ui
 * @param {(...objs: import('phaser').GameObjects.GameObject[]) => void} add
 * @param {{ y: number, text: string, focusKey: string, onToggle: () => void }} cfg
 */
function buildSettingRow(ui, add, { y, text, focusKey, onToggle }) {
    const label = addCenteredText(
        ui.scene,
        GAME_CONFIG.centerX,
        y,
        text,
        menuTextStyle({ fontSize: FONT_SIZE_HINT, fill: DESIGN_TOKENS.texteClair }),
        DEPTH.PANEL_FRAME
    );
    const hit = ui.scene.add.rectangle(GAME_CONFIG.centerX, y, 220, MIN_TOUCH, 0x000000, 0);
    hit.setDepth(DEPTH.PANEL_HIT);
    hit.setInteractive({ useHandCursor: true });
    bindUnifiedInteractiveFocus(
        focusKey,
        () => label.setScale(1.06),
        () => label.setScale(1)
    ).attachHit(hit);
    hit.on('pointerdown', (_p, _lx, _ly, event) => {
        stopUiEvent(event);
        onToggle();
    });
    bindAccessibilityAction(focusKey, onToggle);
    add(label, hit);
    return label;
}

function musicState() {
    if (!hasMusic()) return t('bientôt');
    return isMusicEnabled() ? 'ON' : 'OFF';
}

/** @param {import('../core/ui.js').UI} ui @param {Function} add @param {number} y */
export function buildMusicControl(ui, add, y) {
    const a11yLabel = () => t('Musique {state}', { state: musicState() });
    ui._musicText = buildSettingRow(ui, add, {
        y,
        text: t('MUSIQUE · {state}', { state: musicState() }),
        focusKey: 'menuMusic',
        onToggle: () => {
            if (!hasMusic()) return;
            toggleMusic();
            ui._musicText.setText(t('MUSIQUE · {state}', { state: musicState() }));
            setAccessibilityControlLabel('menuMusic', a11yLabel());
            announceAccessibility(a11yLabel());
        },
    });
    setAccessibilityControlLabel('menuMusic', a11yLabel());
}

/** @param {import('../core/ui.js').UI} ui @param {Function} add @param {number} y */
export function buildLanguageControl(ui, add, y) {
    buildSettingRow(ui, add, {
        y,
        text: t('LANGUE · {language}', { language: LANGUAGES[getLanguage()] }),
        focusKey: 'menuLanguage',
        onToggle: () => cycleLanguage(),
    });
}
