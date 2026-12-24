import { GAME_CONFIG, DIFFICULTY_ORDER } from '../../config.js';
import { DESIGN_TOKENS, menuHomeTextStyle } from '../../designTokens.js';
import {
    addCenteredText,
    DEPTH,
    diffButtonCenter,
    diffLabelColor,
    fitTitleFontSize,
    GAME_TITLE,
    GAME_TITLE_TOP,
    FONT_TITLE,
    FONT_SIZE_BODY,
    MIN_TOUCH,
    stopUiEvent,
    UI_LAYOUT,
} from '../shared/uiLayout.js';
import { addReliefText, syncDifficultyButtonLabel } from '../shared/uiText.js';
import { drawDiffButtons } from './uiMenuLayout.js';

const TOP_SIZE = 16;
const TITLE_SIZE_MAX = 28;

export function buildMenuHeader(ui, elements, layout) {
    const titleSize = Math.min(TITLE_SIZE_MAX, fitTitleFontSize(ui.scene, GAME_TITLE));
    const titleStyle = {
        fontFamily: FONT_TITLE,
        fontSize: `${titleSize}px`,
        fill: DESIGN_TOKENS.accentTitre,
        fontStyle: 'normal',
        stroke: DESIGN_TOKENS.accentTitreContour,
        strokeThickness: 4,
    };
    const { shadow, label: title } = addReliefText(
        ui.scene,
        GAME_CONFIG.centerX,
        layout.title,
        GAME_TITLE,
        titleStyle,
        DEPTH.MENU_PANEL,
        { dx: 3, dy: 4, fill: DESIGN_TOKENS.accentTitreOmbre, alpha: 0.65 }
    );
    const top = addCenteredText(
        ui.scene,
        GAME_CONFIG.centerX,
        UI_LAYOUT.menu.titleTop,
        GAME_TITLE_TOP,
        {
            ...titleStyle,
            fontSize: `${TOP_SIZE}px`,
            fill: DESIGN_TOKENS.texteMenu,
        },
        DEPTH.MENU_PANEL
    );
    ui._menuTitleShadow = shadow;
    elements.push(shadow, top, title);

    return title;
}

export function buildMenuDifficulty(ui, elements, layout, difficulty) {
    const { diffBtn } = UI_LAYOUT;
    ui._diffBtnGraphics = ui.scene.add.graphics().setDepth(DEPTH.MENU_RAISED);
    elements.push(ui._diffBtnGraphics);
    drawDiffButtons(ui, difficulty, layout);

    ui._diffBtnLabels = [];
    DIFFICULTY_ORDER.forEach((diff, i) => {
        const btnCx = diffButtonCenter(i);
        const label = addCenteredText(
            ui.scene,
            btnCx,
            layout.difficulty,
            GAME_CONFIG.difficultyLabels[diff],
            menuHomeTextStyle({
                fontSize: FONT_SIZE_BODY,
                fill: diffLabelColor(ui._currentDifficulty, diff),
            }),
            DEPTH.MENU_BTN_BG
        );
        elements.push(label);

        const hitW = Math.max(diffBtn.width, MIN_TOUCH);
        const hitZone = ui.scene.add.rectangle(
            btnCx,
            layout.difficulty,
            hitW,
            MIN_TOUCH,
            0x000000,
            0
        );
        hitZone.setDepth(DEPTH.MENU_HIT);
        hitZone.setInteractive({ useHandCursor: true });
        hitZone.on('pointerdown', (_p, _lx, _ly, event) => {
            stopUiEvent(event);
            ui.scene.changeDifficulty(diff);
        });
        ui._diffBtnLabels.push({ label, diff, hitZone });
        syncDifficultyButtonLabel(label, ui._currentDifficulty, diff);
        elements.push(hitZone);
    });
}
