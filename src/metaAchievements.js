import { evaluateAchievements } from './metaProgress.js';
import { revealHiddenBird } from './hiddenBirdReveal.js';
import { t } from './i18n.js';
import { buildMetaContext } from './metaContext.js';
import { getSkin, listUnlockedSkins } from './skins/index.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

function notifyNewlyUnlocked(scene, newly) {
    if (newly.length > 0 && scene.achievementNotifier) {
        scene.achievementNotifier(newly);
    }
    return newly;
}

/** Succès liés au score en cours (toasts pendant la manche). @param {SceneContext} scene */
export function notifyAchievementUnlocks(scene) {
    return notifyNewlyUnlocked(scene, evaluateAchievements(scene, { timing: 'score' }));
}

/** Succès de fin de manche (toasts après l’animation de mort). @param {SceneContext} scene */
export function notifyEndOfRoundAchievements(scene) {
    return notifyNewlyUnlocked(scene, evaluateAchievements(scene, { timing: 'roundEnd' }));
}

/** Snapshot des skins débloqués au démarrage de manche. @param {SceneContext} scene */
export function snapshotUnlockedSkins(scene) {
    const ctx = buildMetaContext(scene);
    scene.round.unlockedSkinIdsAtStart = listUnlockedSkins(ctx);
    scene.round.birdFoundAtStart = ctx.birdFound;
}

/**
 * Toasts pour les skins nouvellement débloqués (après persistance du score).
 * @param {SceneContext} scene
 */
export function notifyNewlyUnlockedSkins(scene) {
    if (scene.trainingMode) return [];
    const ctx = buildMetaContext(scene);
    if (ctx.birdFound && scene.round.birdFoundAtStart === false) {
        // Une seule annonce : ses apparences arrivent toutes ensemble.
        revealHiddenBird(scene);
        const title = t('Floppy est sorti de l’ombre !');
        return notifyNewlyUnlocked(scene, [{ id: 'hidden-bird', title, kind: 'secret' }]);
    }
    const before = new Set(scene.round.unlockedSkinIdsAtStart ?? []);
    const newly = listUnlockedSkins(ctx)
        .filter((id) => !before.has(id))
        .map((id) => ({
            id: `skin-${id}`,
            title: getSkin(id).label,
            kind: 'skin',
        }));
    return notifyNewlyUnlocked(scene, newly);
}
