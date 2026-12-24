import { GAME_STATE } from '../../gameState.js';
import { t } from '../../i18n.js';
import { GAME_CONFIG } from '../../config.js';
import { DESIGN_TOKENS, menuTextStyle } from '../../designTokens.js';
import { sceneTween } from '../../motion.js';
import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import { addCenteredText, DEPTH, FONT_SIZE_CHROME } from '../shared/uiLayout.js';
import { acquireHudBannerSlot, releaseHudBannerSlot } from './uiHudBannerStack.js';

/** @param {import('../../sceneTypes.js').SceneContext} scene @param {{ title: string, kind?: string }} achievement */
function showAchievementToast(scene, achievement) {
    const ui = scene.ui;
    if (!ui) return;
    const slot = acquireHudBannerSlot(ui);
    // Fin de manche : au-dessus du panneau, jamais sur ses textes.
    const y = scene.state === GAME_STATE.PLAYING ? slot.y : 20 + (slot.row % 2) * 18;
    const prefixes = { skin: t('Skin'), secret: t('Secret') };
    const prefix = prefixes[achievement.kind] ?? t('Trophée');
    const toast = addCenteredText(
        scene,
        GAME_CONFIG.centerX,
        y,
        t('{kind} · {title}', { kind: prefix, title: achievement.title }),
        menuTextStyle({
            fontSize: FONT_SIZE_CHROME,
            fill: DESIGN_TOKENS.accentTitre,
            fontStyle: 'bold',
            stroke: DESIGN_TOKENS.contourHud,
        }),
        DEPTH.ACHIEVEMENT_TOAST
    );
    toast.__bannerRow = slot.row;
    announceAccessibility(t('{kind} : {title}', { kind: prefix, title: achievement.title }));
    sceneTween(scene, {
        targets: toast,
        alpha: { from: 1, to: 0 },
        y: y - 18,
        duration: 1800,
        // La découverte de l'oiseau caché reste lisible pendant qu'il traverse l'écran.
        delay: achievement.kind === 'secret' ? 2400 : 400,
        ease: 'Power2',
        onComplete: () => {
            releaseHudBannerSlot(ui, slot.row);
            toast.destroy();
        },
    });
}

/** @param {import('../../sceneTypes.js').SceneContext} scene @param {Array<{ title: string, kind?: string }>} achievements */
export function showAchievementToasts(scene, achievements) {
    // Fin de manche : deux lignes au plus, l'espace au-dessus du panneau est court.
    const staggerMs = scene.state === GAME_STATE.PLAYING ? 450 : 1150;
    achievements.forEach((achievement, index) => {
        scene.time.delayedCall(index * staggerMs, () => {
            showAchievementToast(scene, achievement);
        });
    });
}
