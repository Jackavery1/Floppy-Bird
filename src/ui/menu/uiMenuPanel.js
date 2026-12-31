import { DESIGN_TOKENS } from '../../designTokens.js';
import { buildStyledPanelBackdrop, buildPanelPillButton } from './uiMenuPanelChrome.js';
import { prefersReducedMotion, sceneTween } from '../../motion.js';

/** @param {import('phaser').Scene} [scene] @param {import('phaser').GameObjects.GameObject[]} elements */
function killPanelTweens(scene, elements) {
    if (!scene?.tweens?.killTweensOf || !elements?.length) return;
    for (const el of elements) {
        if (el) scene.tweens.killTweensOf(el);
    }
}

/** @param {import('phaser').GameObjects.GameObject[]} elements @param {boolean} visible @param {import('phaser').Scene} [scene] */
export function setMenuPanelVisible(elements, visible, scene) {
    if (!elements || elements.length === 0) return;
    killPanelTweens(scene, elements);
    const animateWithTween = scene && !prefersReducedMotion();

    if (visible) {
        elements.forEach((el) => {
            if (!el?.setVisible) return;
            el.setVisible(true);
            if (animateWithTween && el.setAlpha) {
                el.setAlpha(0);
            } else {
                el.setAlpha?.(1);
            }
        });

        if (animateWithTween) {
            const tweenTargets = elements.filter((el) => el?.setAlpha);
            if (tweenTargets.length > 0) {
                sceneTween(scene, {
                    targets: tweenTargets,
                    alpha: 1,
                    duration: 250,
                    ease: 'Cubic.easeOut',
                });
            }
        }
    } else {
        elements.forEach((el) => {
            el?.setVisible?.(false);
            el?.setAlpha?.(1);
        });
    }
}

/** @param {import('../core/ui.js').UI} ui */
export function syncMenuChromeVisibility(ui) {
    const panelOpen = ui._optionsOpen;
    ui._menuChromeElements?.forEach((el) => el?.setVisible?.(!panelOpen));
}

/**
 * @param {import('phaser').Scene} scene
 * @param {{ panelTop: number, panelH: number, w: number }} panel
 * @param {{ fill?: string, stroke?: string }} [theme]
 */
export function buildMenuPanelBackdrop(scene, panel, theme) {
    return buildStyledPanelBackdrop(scene, panel, {
        fill: theme?.fill ?? DESIGN_TOKENS.fondPanneauGameOver,
        stroke: theme?.stroke ?? DESIGN_TOKENS.boutonPause,
    });
}

/** Tous les boutons du menu ont les mêmes coins arrondis. */
export { buildPanelPillButton as buildMenuToggleButton };
