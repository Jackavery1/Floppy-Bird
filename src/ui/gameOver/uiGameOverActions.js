import { t } from '../../i18n.js';
import { gameOverRestartLabel } from '../../device.js';
import { sceneTween } from '../../motion.js';
import {
    DESIGN_TOKENS,
    hexVersPhaser,
    panelChromeTextStyle,
    yellowChromeButtonTextStyle,
} from '../../designTokens.js';
import {
    announceAccessibility,
    bindAccessibilityAction,
    bindUnifiedInteractiveFocus,
} from '../a11y/uiDomAccessibilityControls.js';
import { ouvrirClassement } from '../../classement/dialogue.js';
import { classementActif } from '../../classement/service.js';
import { shareRound } from '../../shareScore.js';
import { buildPanelPillButton } from '../menu/uiMenuPanelChrome.js';
import { spawnConfetti } from './uiGameOverDecor.js';
import {
    addCenteredText,
    applyFittedLabel,
    DEPTH,
    FONT_SIZE_HINT,
    FONT_SIZE_SMALL,
    GAME_OVER_RESTART_BTN_COLOR,
    GAME_OVER_RESTART_BTN_HOVER,
    GAME_OVER_RESTART_BTN_WIDTH,
    GAME_OVER_RESTART_BTN_HEIGHT,
    gameOverMenuBtnY,
    gameOverPairX,
    gameOverRestartBtnY,
    gameOverWorldBtnY,
    GAME_OVER_WORLD_BTN_HEIGHT,
    MENU_BTN_COLOR,
    MENU_BTN_HOVER,
    MIN_CTA_TOUCH,
    stopUiEvent,
    UI_LAYOUT,
} from '../shared/uiLayout.js';

const RESTART_LABEL_STYLE = yellowChromeButtonTextStyle({ fontSize: FONT_SIZE_HINT });

/**
 * Pied de panneau game over : bouton rejouer, bouton menu et animation d’apparition.
 * @param {import('phaser').Scene} scene
 * @param {import('../core/ui.js').UI} ui
 * @param {number} cx
 * @param {(offset: number) => number} y
 * @param {{ x: number, y: number, w: number, h: number }} P
 * @param {{ isDaily: boolean, finalScore: number, dailyGoal: number }} opts
 * @param {import('phaser').GameObjects.Text} scoreText
 */
export function buildGameOverActions(scene, ui, cx, y, P, opts, _scoreText) {
    const { isDaily } = opts;
    const elements = [];
    const restartBtnY = gameOverRestartBtnY(P);
    const restartLabel = gameOverRestartLabel(isDaily);
    ui._gameOverRestartBtnY = restartBtnY;

    const restartBtnShadow = scene.add.graphics().setDepth(DEPTH.MENU_RAISED);
    restartBtnShadow.fillStyle(0x000000, 0.35);
    restartBtnShadow.fillRoundedRect(
        cx - GAME_OVER_RESTART_BTN_WIDTH / 2,
        restartBtnY - GAME_OVER_RESTART_BTN_HEIGHT / 2 + 3,
        GAME_OVER_RESTART_BTN_WIDTH,
        GAME_OVER_RESTART_BTN_HEIGHT,
        UI_LAYOUT.menuBtn.radius
    );
    ui._restartBtnGraphics = scene.add.graphics().setDepth(DEPTH.MENU_BTN_BG);
    ui.drawGameOverRestartButton(restartBtnY, GAME_OVER_RESTART_BTN_COLOR);

    const restartBtnText = addCenteredText(
        scene,
        cx,
        restartBtnY,
        restartLabel,
        RESTART_LABEL_STYLE,
        DEPTH.MENU_BTN_BG
    );
    applyFittedLabel(
        scene,
        restartBtnText,
        restartLabel,
        RESTART_LABEL_STYLE,
        GAME_OVER_RESTART_BTN_WIDTH - 12
    );
    ui._restartBtnText = restartBtnText;

    const restartHitZone = scene.add.rectangle(
        cx,
        restartBtnY,
        GAME_OVER_RESTART_BTN_WIDTH,
        MIN_CTA_TOUCH,
        0x000000,
        0
    );
    restartHitZone.setDepth(DEPTH.MENU_HIT);
    restartHitZone.setInteractive({ useHandCursor: true });
    bindUnifiedInteractiveFocus(
        'gameOverRestart',
        () => ui.drawGameOverRestartButton(restartBtnY, GAME_OVER_RESTART_BTN_HOVER),
        () => ui.drawGameOverRestartButton(restartBtnY, GAME_OVER_RESTART_BTN_COLOR)
    ).attachHit(restartHitZone);
    restartHitZone.on('pointerdown', (_p, _lx, _ly, event) => {
        stopUiEvent(event);
        scene.handlePrimaryAction();
    });

    elements.push(restartBtnShadow, ui._restartBtnGraphics, restartBtnText, restartHitZone);

    if (classementActif()) elements.push(...buildWorldButton(scene, ui, cx, P, opts));

    const menuBtnY = gameOverMenuBtnY(P);
    ui._gameOverMenuBtnY = menuBtnY;
    const pairButton = (cfg) =>
        buildPanelPillButton(scene, elements, {
            cy: menuBtnY,
            width: UI_LAYOUT.menuBtn.width,
            height: MIN_CTA_TOUCH,
            depth: DEPTH.MENU_BTN_BG,
            color: MENU_BTN_COLOR,
            stroke: hexVersPhaser(DESIGN_TOKENS.contourMenu),
            hoverColor: MENU_BTN_HOVER,
            labelStroke: DESIGN_TOKENS.contourMenu,
            labelStyle: panelChromeTextStyle({
                fontSize: FONT_SIZE_SMALL,
                fill: DESIGN_TOKENS.texteMenu,
            }),
            ...cfg,
        });
    pairButton({
        cx: gameOverPairX(-1),
        labelText: t('MENU'),
        focusKey: 'gameOverMenu',
        onToggle: () => scene.returnToMenu(),
    });
    const share = pairButton({
        cx: gameOverPairX(1),
        labelText: t('PARTAGER'),
        focusKey: 'gameOverShare',
        // Le partage n'est autorisé qu'au relâchement du doigt.
        activateOn: 'pointerup',
        onToggle: () => shareScore(),
    });

    const shareScore = async () => {
        const result = await shareRound({
            score: opts.finalScore,
            dailyGoal: isDaily ? opts.dailyGoal : 0,
            difficulty: ui._currentDifficulty,
            hardcore: Boolean(scene.hardcoreMode),
        });
        if (result !== 'copied' || !share.label.active) return;
        share.label.setText(t('COPIE OK'));
        announceAccessibility(t('Score copié dans le presse-papiers'));
        scene.time.delayedCall(1600, () => {
            if (share.label.active) share.label.setText(t('PARTAGER'));
        });
    };
    bindAccessibilityAction('gameOverShare', shareScore);

    return elements;
}

/** Publier la partie, ou consulter le classement si elle ne compte pas. */
function buildWorldButton(scene, ui, cx, P, { finalScore, isDaily }) {
    const elements = [];
    const partie = scene.round?.partieEnLigne ?? null;
    const ouvrir = () =>
        ouvrirClassement({
            mode: isDaily ? 'defi' : scene.hardcoreMode ? 'hardcore' : 'classique',
            difficulte: ui._currentDifficulty,
            partie,
            score: finalScore,
        });
    buildPanelPillButton(scene, elements, {
        cx,
        cy: gameOverWorldBtnY(P),
        width: GAME_OVER_RESTART_BTN_WIDTH,
        height: GAME_OVER_WORLD_BTN_HEIGHT,
        minHeight: GAME_OVER_WORLD_BTN_HEIGHT,
        depth: DEPTH.MENU_BTN_BG,
        color: hexVersPhaser(DESIGN_TOKENS.boutonScores),
        stroke: hexVersPhaser(DESIGN_TOKENS.boutonScoresStroke),
        hoverColor: hexVersPhaser(DESIGN_TOKENS.boutonScoresHover),
        labelStroke: DESIGN_TOKENS.contourScores,
        labelText: partie && finalScore > 0 ? t('PUBLIER MON SCORE') : t('CLASSEMENT MONDIAL'),
        labelStyle: panelChromeTextStyle({
            fontSize: FONT_SIZE_SMALL,
            fill: DESIGN_TOKENS.texteMenu,
        }),
        focusKey: 'gameOverWorld',
        activateOn: 'pointerup',
        onToggle: ouvrir,
    });
    bindAccessibilityAction('gameOverWorld', ouvrir);
    return elements;
}

/** Animation d’apparition progressive du panneau game over. */
export function animateGameOverReveal(scene, elements, scoreText, finalScore, isNewRecord, cx, P) {
    elements.forEach((e) => e.setAlpha(0));
    sceneTween(scene, {
        targets: elements,
        alpha: 1,
        duration: 500,
        ease: 'Power2',
    });

    const counter = { v: 0 };
    sceneTween(scene, {
        targets: counter,
        v: finalScore,
        duration: 650,
        delay: 150,
        ease: 'Cubic.easeOut',
        onUpdate: () => scoreText.setText(String(Math.round(counter.v))),
        onComplete: () => scoreText.setText(String(finalScore)),
    });

    if (isNewRecord) {
        spawnConfetti(scene, cx, P.y - 6, elements);
    }
}
