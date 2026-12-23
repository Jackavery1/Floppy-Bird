import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import { t } from '../../i18n.js';
import { buildMetaContext } from '../../metaContext.js';
import { loadSelectedSkin } from '../../metaStorage.js';
import { loadHighScore } from '../../highScores.js';
import { getSkin, listUnlockedSkins, SKIN_IDS } from '../../skins/index.js';
import { getSkinPattern } from '../../skinPatterns.js';
import { DESIGN_TOKENS, hexVersPhaser } from '../../designTokens.js';

/** Explique comment débloquer une apparence. @param {import('../core/ui.js').UI} ui @param {string} skinId */
export function showLockedSkinHint(ui, skinId) {
    const { label, hint } = getSkin(skinId);
    const text = t('{skin} · verrouillé : {hint}', { skin: label, hint });
    ui._skinsPatternLine?.setText(text);
    announceAccessibility(text);
}

/** @param {import('../core/ui.js').UI} ui @param {{ keepHint?: boolean }} [opts] */
export function refreshSkinsTab(ui, { keepHint = false } = {}) {
    if (!ui._skinCells) return;
    const scene = ui.scene;
    const ctx = buildMetaContext(scene);
    const unlocked = new Set(listUnlockedSkins(ctx));
    const selected = loadSelectedSkin();

    ui._skinsCountLine?.setText(
        t('{n}/{total} débloqués', { n: ctx.unlockedSkinCount, total: SKIN_IDS.length })
    );

    if (!keepHint) {
        const { label } = getSkin(selected);
        ui._skinsPatternLine?.setText(`${label} · ${getSkinPattern(selected).tagline}`);
    }

    ui._skinCells.forEach(({ skinId, frame, preview, nameLabel, recordLabel }) => {
        const isUnlocked = unlocked.has(skinId);
        const isSelected = skinId === selected;
        preview.setAlpha(isUnlocked ? 1 : 0.28);
        nameLabel.setColor(
            isUnlocked
                ? isSelected
                    ? DESIGN_TOKENS.accent
                    : DESIGN_TOKENS.texteSkinLabel
                : DESIGN_TOKENS.texteVerrouille
        );
        nameLabel.setText(getSkin(skinId).label);
        frame.setStrokeStyle(
            2,
            isSelected
                ? hexVersPhaser(DESIGN_TOKENS.accent)
                : hexVersPhaser(DESIGN_TOKENS.cadreSkinContour)
        );
        if (recordLabel) {
            if (isUnlocked) {
                const best = loadHighScore(scene.difficulty, scene.hardcoreMode, skinId);
                recordLabel.setVisible(true);
                recordLabel.setText(best > 0 ? `★ ${best}` : '');
            } else {
                recordLabel.setVisible(false);
                recordLabel.setText('');
            }
        }
    });
}
