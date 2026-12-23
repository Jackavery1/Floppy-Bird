import { GAME_STATE } from './gameState.js';
import { isResumeCountdownActive } from './resumeCountdown.js';
import { resumeAudio, suspendAudio } from './audio.js';

/** Même condition que `#landscape-hint` dans style.css. */
const SIDEWAYS = '(orientation: landscape) and (pointer: coarse) and (max-height: 520px)';

export const isPhoneSideways = (win = window) => Boolean(win.matchMedia?.(SIDEWAYS).matches);

/**
 * Met la partie en pause quand le joueur quitte l'onglet, l'application ou la fenêtre, ou couche
 * son téléphone : le message « Tourne ton téléphone » cache alors tout le jeu.
 * La reprise reste manuelle : on ne revient jamais en plein vol.
 * @param {import('phaser').Game} game
 */
export function initAutoPause(game, doc = document, win = doc.defaultView) {
    const pause = () => {
        game.scene?.getScene?.('LegacyScene')?.mettreEnPause();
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
    win?.addEventListener?.('resize', () => isPhoneSideways(win) && pause());
}
