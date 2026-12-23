import { hasCoyoteGrace } from './sceneCoyote.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {SceneContext} scene */
function resolveTrainingTimeScale(scene) {
    return scene.trainingMode ? scene.trainingTimeScale : 1;
}

/** @param {SceneContext} scene */
export function frameStep(scene) {
    const base = (scene.game.loop.delta / 1000) * 60;
    if (scene.trainingMode) {
        return base * resolveTrainingTimeScale(scene);
    }
    return base;
}

/** @param {number} totalStep @param {number} [maxStep] */
export function splitPhysicsSteps(totalStep, maxStep = 1) {
    if (totalStep <= 0) return [];
    const steps = [];
    let remaining = totalStep;
    while (remaining > 0) {
        const chunk = Math.min(maxStep, remaining);
        steps.push(chunk);
        remaining -= chunk;
    }
    return steps;
}

export function warnFileProtocol() {
    if (typeof location === 'undefined' || location.protocol !== 'file:') return;
    if (document.getElementById('file-protocol-warn')) return;
    const warn = document.createElement('div');
    warn.id = 'file-protocol-warn';
    warn.textContent = 'Lance le jeu avec npm run dev (serveur Vite requis pour scores et PWA).';
    document.body.prepend(warn);
}

/** @param {SceneContext} scene */
export function primeAudio(scene, resumeAudio) {
    const resume = () => resumeAudio();
    scene.input.once('pointerdown', resume);
    scene.input.keyboard.once('keydown', resume);
    // Au doigt, le navigateur n'autorise le son qu'au relâchement : la musique du menu en dépend.
    if (typeof document !== 'undefined') {
        document.addEventListener?.('pointerup', resume, { once: true, capture: true });
    }
}

/** @param {SceneContext} scene */
export function applyTrainingTimeScale(scene) {
    scene.time.timeScale = resolveTrainingTimeScale(scene);
}

/** @param {SceneContext} scene */
export function checkCollisions(scene) {
    if (scene.round.spawnInvincible) return;
    if (!scene.pipes.checkCollisionWithBird(scene.bird.getBounds())) return;
    if (hasCoyoteGrace(scene)) return;
    scene.triggerDeath('pipe');
}
