import { GAME_STATE } from './gameState.js';
import { isResumeCountdownActive } from './resumeCountdown.js';
import { resumeAudio, suspendAudio } from './audio.js';

/**
 * Met la partie en pause quand le joueur quitte l'onglet, l'application ou la fenêtre.
 * La reprise reste manuelle : on ne revient jamais en plein vol.
 * @param {import('phaser').Game} game
 */
export function initAutoPause(game, doc = document, win = doc.defaultView) {
    const pause = () => {
        const scene = game.scene?.getScene?.('GameScene');
        if (!scene) return;
        if (scene.state === GAME_STATE.PLAYING || isResumeCountdownActive(scene))
            scene.togglePause();
    };
    const onVisibility = () => {
        if (doc.visibilityState === 'hidden') {
            pause();
            suspendAudio();
        } else {
            resumeAudio();
        }
    };
    doc.addEventListener?.('visibilitychange', onVisibility);
    win?.addEventListener?.('blur', pause);
}
