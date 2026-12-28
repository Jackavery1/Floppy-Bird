/** Passe du menu au mode aventure, et retour. Le reste vit dans `src/legacy/`, chargé à la demande. */
import { GAME_STATE } from './gameState.js';
import { t } from './i18n.js';
import { setMenuPage } from './menuPage.js';
import { persoChoisi } from './persos.js';
import { showMenu } from './sceneFlow.js';
import { exitMenuForRound } from './sceneFlowOverlays.js';
import { syncShellGameState } from './shellGameState.js';
import { announceAccessibility } from './ui/a11y/uiDomAccessibilityControls.js';

const KEY = 'LegacyScene';

/** @param {{ scene?: any }} game */
export function isAdventureRunning(game) {
    return Boolean(game.scene?.isActive?.(KEY));
}

/**
 * @param {import('./sceneTypes.js').SceneContext} scene
 * @param {() => Promise<any>} [load]
 * @param {{ libre?: string }} [options] `libre` : partie sans fin avec ce personnage
 */
export async function launchAdventure(
    scene,
    load = () => import('./legacy/LegacyScene.js'),
    { libre } = {}
) {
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
            libre,
            hardcore: scene.hardcoreMode,
            // L'entraînement ralentit la partie, et n'enregistre rien.
            ralenti: scene.trainingMode ? scene.trainingTimeScale : 1,
            difficulte: scene.difficulty,
            onDifficulte: (difficulty) => (scene.difficulty = difficulty),
            onQuitter: (page = 'home') => leaveAdventure(scene, page),
        });
    } catch {
        announceAccessibility(t('Chargement impossible. Vérifie ta connexion.'));
    } finally {
        scene._adventureLoading = false;
    }
}

/** Partie libre avec un personnage de l'aventure, dans son monde. @param {any} scene */
export const launchFreePlay = (scene) =>
    launchAdventure(scene, undefined, { libre: persoChoisi() });

/** @param {import('./sceneTypes.js').SceneContext} scene @param {any} [page] page du menu à ouvrir */
export function leaveAdventure(scene, page = 'home') {
    setMenuPage(page);
    scene.game.scene.remove(KEY);
    document.documentElement.classList.remove('legacy');
    scene.scene.wake();
    showMenu(scene);
}
