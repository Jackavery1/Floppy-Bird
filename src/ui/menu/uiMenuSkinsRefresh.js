import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import { t } from '../../i18n.js';
import { buildMetaContext } from '../../metaContext.js';
import { loadSelectedSkin } from '../../metaStorage.js';
import { loadHighScore } from '../../highScores.js';
import { getSkin, listUnlockedSkins, SKIN_IDS } from '../../skins/index.js';
import { isBirdFound } from '../../hiddenBird.js';
import { getSkinPattern } from '../../skinPatterns.js';
import { DESIGN_TOKENS, hexVersPhaser } from '../../designTokens.js';

const HIDDEN_HINT = t('Un très grand score le fera sortir.');

/** Explique comment débloquer une apparence. @param {import('../core/ui.js').UI} ui @param {string} skinId */
export function showLockedSkinHint(ui, skinId) {
    const { label, hint } = getSkin(skinId);
    const text = isBirdFound()
        ? t('{skin} · verrouillé : {hint}', { skin: label, hint })
        : HIDDEN_HINT;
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

    const { birdFound } = ctx;
    ui._skinsCountLine?.setText(
        birdFound
            ? t('{n}/{total} débloqués', { n: ctx.unlockedSkinCount, total: SKIN_IDS.length })
            : t('Quelqu’un se cache ici…')
    );

    if (!keepHint) {
        const about =
            selected === 'classic'
                ? t('rappuie : Riffbec revient')
                : getSkinPattern(selected).tagline;
        ui._skinsPatternLine?.setText(
            birdFound ? `${getSkin(selected).label} · ${about}` : HIDDEN_HINT
        );
    }

    ui._skinCells.forEach(({ skinId, frame, preview, nameLabel, recordLabel }) => {
        const isUnlocked = birdFound && unlocked.has(skinId);
        const isSelected = birdFound && skinId === selected;
        preview.setAlpha(isUnlocked || !birdFound ? 1 : 0.28);
        if (birdFound) preview.clearTint?.();
        else preview.setTintFill?.(0x0b1020);
        nameLabel.setColor(
            isUnlocked
                ? isSelected
                    ? DESIGN_TOKENS.accent
                    : DESIGN_TOKENS.texteSkinLabel
                : DESIGN_TOKENS.texteVerrouille
        );
        nameLabel.setText(birdFound ? getSkin(skinId).label : '???');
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
