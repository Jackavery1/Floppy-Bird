import { GAME_STATE } from './gameState.js';
import { t } from './i18n.js';
import { clearPauseOverlay } from './sceneFlowOverlays.js';
import { syncShellGameState } from './shellGameState.js';
import { announceAccessibility } from './ui/a11y/uiDomAccessibilityControls.js';

/** 3 · 2 · 1 : le temps de reposer le doigt, sans dépasser 3 secondes. */
const STEPS = 3;
const STEP_MS = 800;

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {SceneContext} scene */
export function isResumeCountdownActive(scene) {
    return scene._resumeCountdown != null;
}

/** @param {SceneContext} scene */
export function cancelResumeCountdown(scene) {
    if (!isResumeCountdownActive(scene)) return;
    clearTimeout(scene._resumeCountdown);
    scene._resumeCountdown = null;
    scene.ui.showResumeCount?.(null);
}

/** La partie reste en pause pendant le décompte. @param {SceneContext} scene @param {() => void} onDone */
export function startResumeCountdown(scene, onDone) {
    cancelResumeCountdown(scene);
    clearPauseOverlay(scene);
    // Le voile sombre disparaît : on voit où l'on reprend.
    syncShellGameState(GAME_STATE.PLAYING);
    announceAccessibility(t('Reprise dans 3 secondes'));
    const tick = (left) => {
        if (left === 0) {
            cancelResumeCountdown(scene);
            onDone();
            return;
        }
        scene.ui.showResumeCount?.(left);
        scene._resumeCountdown = setTimeout(() => tick(left - 1), STEP_MS);
    };
    tick(STEPS);
}
