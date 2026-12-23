import { t } from '../../i18n.js';
import { buildMetaContext } from '../../metaContext.js';
import { loadSelectedSkin } from '../../metaStorage.js';
import { applySelectedSkin } from '../../skins/skinSelection.js';
import { getSkin, cycleUnlockedSkin } from '../../skins/index.js';
import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import { refreshSkinsTab, showLockedSkinHint } from './uiMenuSkinsRefresh.js';

/** @param {import('../core/ui.js').UI} ui @param {number} step */
export function cycleMenuSkin(ui, step) {
    const ctx = buildMetaContext(ui.scene);
    const current = loadSelectedSkin();
    const nextId = cycleUnlockedSkin(current, ctx, step);
    if (!ctx.birdFound) return showLockedSkinHint(ui, current);
    if (nextId === current) return;
    applySelectedSkin(ui.scene, nextId);
    refreshSkinsTab(ui);
    const nextSkin = getSkin(nextId);
    announceAccessibility(t('Apparence sélectionnée : {skin}', { skin: nextSkin.label }));
}
