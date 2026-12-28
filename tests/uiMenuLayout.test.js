import { describe, it, expect, vi } from 'vitest';
import { GAME_CONFIG } from '../src/config.js';
import { UI_LAYOUT } from '../src/ui/shared/uiLayout.js';
import { applyMenuLayout, drawDiffButtons } from '../src/ui/menu/uiMenuLayout.js';
import { bestScoreLabel } from '../src/scoreLabels.js';

function createUiStub() {
    const graphics = { clear: vi.fn(), fillStyle: vi.fn(), fillRoundedRect: vi.fn() };
    return {
        _diffBtnGraphics: graphics,
        _hoveredDifficulty: null,
        _currentDifficulty: 'normal',
        _menuLayout: null,
        _diffBtnLabels: [
            {
                label: { setY: vi.fn(), setColor: vi.fn() },
                diff: 'easy',
                hitZone: { setY: vi.fn(), x: 0 },
            },
            {
                label: { setY: vi.fn(), setColor: vi.fn() },
                diff: 'normal',
                hitZone: { setY: vi.fn(), x: 0 },
            },
            {
                label: { setY: vi.fn(), setColor: vi.fn() },
                diff: 'hard',
                hitZone: { setY: vi.fn(), x: 0 },
            },
        ],
        _startText: { setY: vi.fn() },
        _dailyBtnLabel: { setY: vi.fn() },
        _dailyBtnBg: { setY: vi.fn() },
        _dailyBtnHit: { setY: vi.fn() },
        _optionsBtnLabel: { setPosition: vi.fn() },
        _optionsBtnHit: { setPosition: vi.fn() },
        _optionsBtnBg: { setPosition: vi.fn() },
    };
}

describe('uiMenuLayout', () => {
    it('drawDiffButtons dessine trois boutons difficulté', () => {
        const ui = createUiStub();
        const layout = UI_LAYOUT.menu;
        drawDiffButtons(ui, 'normal', layout);
        expect(ui._diffBtnGraphics.fillRoundedRect).toHaveBeenCalledTimes(3);
    });

    it('applyMenuLayout repositionne les contrôles du menu', () => {
        const ui = createUiStub();
        applyMenuLayout(ui, 'hard');
        expect(ui._menuLayout).toEqual(UI_LAYOUT.menu);
        expect(ui._startText.setY).toHaveBeenCalledWith(UI_LAYOUT.menu.start);
        expect(ui._optionsBtnBg.setPosition).toHaveBeenCalledWith(
            UI_LAYOUT.menu.optionsBtn,
            UI_LAYOUT.menu.menuRow
        );
    });

    it('bestScoreLabel distingue classique et hardcore', () => {
        expect(bestScoreLabel('normal', false)).toBe('MEILLEUR (NORMAL)');
        expect(bestScoreLabel('hard', true)).toBe('MEILLEUR HARDCORE (DIFFICILE)');
    });

    it('le layout menu reste dans le canvas', () => {
        expect(UI_LAYOUT.menu.hint1).toBeLessThanOrEqual(GAME_CONFIG.height);
    });
});
