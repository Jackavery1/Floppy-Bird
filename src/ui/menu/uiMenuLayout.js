import { DIFFICULTY_ORDER } from '../../config.js';
import {
    computeMenuLayout,
    diffButtonCenter,
    DIFF_BTN_ACTIVE,
    DIFF_BTN_HOVER,
    DIFF_BTN_IDLE,
    UI_LAYOUT,
} from '../shared/uiLayout.js';
import { syncDifficultyButtonLabel } from '../shared/uiText.js';

export function drawDiffButtons(ui, difficulty, layout) {
    if (!ui._diffBtnGraphics) return;
    const g = ui._diffBtnGraphics;
    g.clear();

    const { diffBtn } = UI_LAYOUT;
    const diffY = layout.difficulty;

    DIFFICULTY_ORDER.forEach((diff, i) => {
        const bx = diffBtn.x[i];
        const by = diffY - diffBtn.height / 2;
        if (difficulty === diff) {
            g.fillStyle(DIFF_BTN_ACTIVE, 1);
        } else if (ui._hoveredDifficulty === diff || ui._focusedDifficulty === diff) {
            g.fillStyle(DIFF_BTN_HOVER.color, DIFF_BTN_HOVER.alpha);
        } else {
            g.fillStyle(DIFF_BTN_IDLE.color, DIFF_BTN_IDLE.alpha);
        }
        g.fillRoundedRect(bx, by, diffBtn.width, diffBtn.height, diffBtn.radius);
    });
}

export function applyMenuLayout(ui, difficulty) {
    const layout = computeMenuLayout();
    ui._menuLayout = layout;

    drawDiffButtons(ui, difficulty, layout);
    ui._diffBtnLabels?.forEach(({ label, diff, hitZone }, i) => {
        label.setY(layout.difficulty);
        syncDifficultyButtonLabel(label, ui._currentDifficulty, diff);
        hitZone.setY(layout.difficulty);
        hitZone.x = diffButtonCenter(i);
    });

    ui._startText?.setY(layout.start);
    ui._firstRunHint?.setY(layout.hint1 ?? UI_LAYOUT.menu.hint1);
    ui._dailyBtnBg?.setY(layout.dailyBtn);
    ui._dailyBtnHit?.setY(layout.dailyBtn);
    ui._dailyBtnLabel?.setY(layout.dailyBtn - 7);
    ui._dailyBtnSubtitle?.setY(layout.dailyBtn + 13);
    // Le bouton des scores est dessiné à sa place ; celui des options est un rectangle à poser.
    for (const part of ['Bg', 'Label', 'Hit'])
        ui[`_optionsBtn${part}`]?.setPosition?.(layout.optionsBtn, layout.menuRow);
}
