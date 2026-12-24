import { t } from '../../i18n.js';
import { GAME_CONFIG, DIFFICULTY_ORDER } from '../../config.js';
import {
    DESIGN_TOKENS,
    hexVersPhaser,
    menuHomeTextStyle,
    panelChromeTextStyle,
} from '../../designTokens.js';
import { loadHighScore } from '../../highScores.js';
import { loadUnlockedAchievements } from '../../metaStorage.js';
import { ACHIEVEMENTS } from '../../achievements.js';
import {
    addCenteredText,
    DEPTH,
    MIN_TOUCH,
    FONT_SIZE_BODY,
    FONT_SIZE_HINT,
    UI_LAYOUT,
} from '../shared/uiLayout.js';
import { ouvrirClassement } from '../../classement/dialogue.js';
import { classementActif } from '../../classement/service.js';
import { bindAccessibilityAction } from '../a11y/uiDomAccessibilityControls.js';
import { buildMenuToggleButton } from './uiMenuPanel.js';

const SCORES_BTN_COLOR = hexVersPhaser(DESIGN_TOKENS.boutonScores);
const SCORES_BTN_STROKE = hexVersPhaser(DESIGN_TOKENS.boutonScoresStroke);
const SCORES_BTN_HOVER = hexVersPhaser(DESIGN_TOKENS.boutonScoresHover);

function scoreLineStyle() {
    return menuHomeTextStyle({
        fontSize: FONT_SIZE_BODY,
    });
}

/** @typedef {'easy'|'normal'|'hard'} DifficultyId */

/**
 * @param {import('../core/ui.js').UI} ui
 * @param {import('phaser').GameObjects.GameObject[]} elements
 * @param {import('phaser').GameObjects.GameObject[]} panelElements
 */
export function buildScoresTab(ui, elements, panelElements) {
    const scene = ui.scene;
    const panel = UI_LAYOUT.scoresPanel;
    ui._scoresTabElements = [];

    const title = addCenteredText(
        scene,
        GAME_CONFIG.centerX,
        panel.scoresTitle,
        t('MEILLEURS SCORES'),
        panelChromeTextStyle({
            fontSize: FONT_SIZE_HINT,
            fill: DESIGN_TOKENS.accentTitre,
            fontStyle: 'bold',
            stroke: DESIGN_TOKENS.accentTitreContour,
        }),
        DEPTH.PANEL_FRAME
    );
    panelElements.push(title);
    elements.push(title);
    ui._scoresTabElements.push(title);

    const titleRule = scene.add.graphics().setDepth(DEPTH.PANEL_FRAME);
    titleRule.lineStyle(1, SCORES_BTN_STROKE, 0.45);
    titleRule.lineBetween(
        GAME_CONFIG.centerX - 88,
        panel.scoresTitle + 14,
        GAME_CONFIG.centerX + 88,
        panel.scoresTitle + 14
    );
    panelElements.push(titleRule);
    elements.push(titleRule);
    ui._scoresTabElements.push(titleRule);

    ui._scoreLines = DIFFICULTY_ORDER.map((diff, i) => {
        const y = panel.scoresFirst + i * panel.scoresGap;
        const label = addCenteredText(
            scene,
            GAME_CONFIG.centerX,
            y,
            formatScoreLine(diff),
            {
                ...scoreLineStyle(),
                fill: GAME_CONFIG.difficultyColors[diff],
            },
            DEPTH.PANEL_FRAME
        );
        panelElements.push(label);
        elements.push(label);
        ui._scoresTabElements.push(label);
        return { diff, label };
    });

    ui._hardcoreScoreLines = DIFFICULTY_ORDER.map((diff, i) => {
        const y = panel.scoresHardcoreFirst + i * panel.scoresHardcoreGap;
        const label = addCenteredText(
            scene,
            GAME_CONFIG.centerX,
            y,
            formatHardcoreScoreLine(diff),
            {
                ...scoreLineStyle(),
                fill: DESIGN_TOKENS.badgeHardcore,
            },
            DEPTH.PANEL_FRAME
        );
        panelElements.push(label);
        elements.push(label);
        ui._scoresTabElements.push(label);
        return { diff, label };
    });

    ui._achievementsScoreLine = addCenteredText(
        scene,
        GAME_CONFIG.centerX,
        panel.scoresAchievements,
        formatAchievementsLine(),
        menuHomeTextStyle({
            fill: DESIGN_TOKENS.medailleOr,
            stroke: DESIGN_TOKENS.contourMenu,
        }),
        DEPTH.PANEL_FRAME
    );
    const trophiesHit = scene.add
        .rectangle(GAME_CONFIG.centerX, panel.scoresAchievements, 220, MIN_TOUCH, 0x000000, 0)
        .setDepth(DEPTH.PANEL_HIT);
    trophiesHit.setInteractive({ useHandCursor: true });
    // La liste vit avec l'aventure, chargée à la demande.
    trophiesHit.on('pointerup', async () => {
        const { montrerTrophees } = await import('../../legacy/extras.js');
        montrerTrophees(() => {});
    });
    panelElements.push(trophiesHit);
    elements.push(trophiesHit);
    ui._scoresTabElements.push(trophiesHit);
    panelElements.push(ui._achievementsScoreLine);
    elements.push(ui._achievementsScoreLine);
    ui._scoresTabElements.push(ui._achievementsScoreLine);

    if (classementActif()) {
        const ouvrir = () =>
            ouvrirClassement({
                mode: scene.hardcoreMode ? 'hardcore' : 'classique',
                difficulte: ui._currentDifficulty,
            });
        const worldBtn = buildMenuToggleButton(scene, elements, {
            cx: GAME_CONFIG.centerX,
            cy: panel.worldBtn,
            width: 220,
            depth: DEPTH.PANEL_FRAME,
            color: SCORES_BTN_COLOR,
            stroke: SCORES_BTN_STROKE,
            hoverColor: SCORES_BTN_HOVER,
            labelText: t('CLASSEMENT MONDIAL'),
            labelStroke: DESIGN_TOKENS.contourScores,
            rounded: true,
            focusKey: 'menuScoresWorld',
            // Ouvrir au relâchement : sinon le doigt se lève sur la fenêtre et la referme.
            activateOn: 'pointerup',
            onToggle: ouvrir,
        });
        bindAccessibilityAction('menuScoresWorld', ouvrir);
        panelElements.push(worldBtn.bg, worldBtn.label, worldBtn.hit);
        ui._scoresTabElements.push(worldBtn.bg, worldBtn.label, worldBtn.hit);
    }

    const closeBtn = buildMenuToggleButton(scene, elements, {
        cx: GAME_CONFIG.centerX,
        cy: panel.closeBtn,
        width: 160,
        depth: DEPTH.PANEL_FRAME,
        color: SCORES_BTN_COLOR,
        stroke: SCORES_BTN_STROKE,
        hoverColor: SCORES_BTN_HOVER,
        labelText: t('< RETOUR'),
        labelStroke: DESIGN_TOKENS.contourScores,
        rounded: true,
        focusKey: 'menuScoresClose',
        onToggle: () => ui._scoresPanelController?.setOpen(false),
    });
    panelElements.push(closeBtn.bg, closeBtn.label, closeBtn.hit);
    ui._scoresTabElements.push(closeBtn.bg, closeBtn.label, closeBtn.hit);
    ui._scoresCloseHit = closeBtn.hit;
    ui._scoresClosePaint = closeBtn.paint;
}

/** @param {DifficultyId} diff */
function formatScoreLine(diff) {
    const label = GAME_CONFIG.difficultyLabels[diff];
    const score = loadHighScore(diff, false);
    return `${label} · ${score}`;
}

/** @param {DifficultyId} diff */
function formatHardcoreScoreLine(diff) {
    const label = GAME_CONFIG.difficultyLabels[diff];
    const score = loadHighScore(diff, true);
    return t('HARDCORE {difficulty} · {score}', { difficulty: label, score });
}

function formatAchievementsLine() {
    const n = loadUnlockedAchievements().length;
    return t('★ TROPHÉES · {n}/{total} ›', { n, total: ACHIEVEMENTS.length });
}

/** @param {import('../core/ui.js').UI} ui */
export function refreshScoresTab(ui) {
    if (!ui._scoreLines) return;
    ui._scoreLines.forEach(({ diff, label }) => {
        label.setText(formatScoreLine(diff));
    });
    ui._hardcoreScoreLines?.forEach(({ diff, label }) => {
        label.setText(formatHardcoreScoreLine(diff));
    });
    ui._achievementsScoreLine?.setText(formatAchievementsLine());
}
