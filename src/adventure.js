/** Passe du menu au mode aventure, et retour. Le reste vit dans `src/legacy/`, chargé à la demande. */
import { GAME_STATE } from './gameState.js';
import { t } from './i18n.js';
import { showMenu } from './sceneFlow.js';
import { exitMenuForRound } from './sceneFlowOverlays.js';
import { syncShellGameState } from './shellGameState.js';
import { announceAccessibility } from './ui/a11y/uiDomAccessibilityControls.js';

const KEY = 'LegacyScene';

/** @param {{ scene?: any }} game */
export function isAdventureRunning(game) {
    return Boolean(game.scene?.isActive?.(KEY));
}

/** @param {import('./sceneTypes.js').SceneContext} scene */
export async function launchAdventure(scene, load = () => import('./legacy/LegacyScene.js')) {
    if (scene.state !== GAME_STATE.MENU || scene._adventureLoading) return;
    scene._adventureLoading = true;
    try {
        const { LegacyScene } = await load();
        // Le joueur a pu lancer une partie pendant le chargement.
        if (scene.state !== GAME_STATE.MENU) return;
        exitMenuForRound(scene);
        syncShellGameState(GAME_STATE.PLAYING);
        document.documentElement.classList.add('legacy');
        scene.scene.sleep();
        scene.game.scene.add(KEY, LegacyScene, true, {
            difficulte: scene.difficulty,
            onQuitter: () => leaveAdventure(scene),
        });
    } catch {
        announceAccessibility(t('Chargement impossible. Vérifie ta connexion.'));
    } finally {
        scene._adventureLoading = false;
    }
}

/** @param {import('./sceneTypes.js').SceneContext} scene */
export function leaveAdventure(scene) {
    scene.game.scene.remove(KEY);
    document.documentElement.classList.remove('legacy');
    scene.scene.wake();
    showMenu(scene);
}
