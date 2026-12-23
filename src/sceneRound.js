import { updateSkyForScore } from './skyThemes.js';
import { GAME_CONFIG } from './config.js';
import { takeRivalVictory } from './friendChallenge.js';
import { GAME_STATE } from './gameState.js';
import { birdClearedPipeForScore } from './pipeCollision.js';
import { ensurePipeTextures } from './textures/pipeTextures.js';
import { playScoreFeedback } from './sceneFeedback.js';
import { notifyAchievementUnlocks } from './metaAchievements.js';
import { handleScoreMilestones } from './sceneScoreMilestones.js';
import { onTutorialFirstScore } from './tutorialProgress.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {SceneContext} scene */
function maybeCelebrateDailyGoal(scene) {
    const { round } = scene;
    if (scene.playMode !== 'daily' || scene.dailyGoal <= 0) return;
    if (round.score < scene.dailyGoal || round.dailyGoalCelebrated) return;
    round.dailyGoalCelebrated = true;
    scene.ui.showDailyGoalReached?.();
}

export function shouldNotifyRecord(score, roundHighScore, recordNotified) {
    return !recordNotified && score > 0 && score > roundHighScore;
}

/** @param {SceneContext} scene */
export function cancelPipeSpawnTimer(scene) {
    const { round } = scene;
    if (round.pipeSpawnTimer) {
        round.pipeSpawnTimer.remove(false);
        round.pipeSpawnTimer = null;
    }
}

/** @param {SceneContext} scene */
export function scheduleFirstPipe(scene) {
    cancelPipeSpawnTimer(scene);
    ensurePipeTextures(scene);
    const spawnWave = () => {
        scene.round.pipeSpawnTimer = null;
        if (scene.state !== GAME_STATE.PLAYING || !scene.pipes) return;
        if (scene.pipes.topPipes?.length > 0) return;
        scene.pipes.spawn();
    };
    scene.round.pipeSpawnTimer = scene.time.delayedCall(
        GAME_CONFIG.round.pipeSpawnDelayMs,
        spawnWave
    );
}

/** Spawn immédiat (secours si le timer Phaser ne se déclenche pas). */
export function spawnPipeWave(scene) {
    if (scene.state !== GAME_STATE.PLAYING || !scene.pipes) return false;
    ensurePipeTextures(scene);
    scene.pipes.spawn();
    return scene.pipes.topPipes.length > 0;
}

/** @param {SceneContext} scene @param {number} deltaMs */
export function tickPipeSpawnFallback(scene, deltaMs) {
    if (scene.state !== GAME_STATE.PLAYING || !scene.pipes) return;
    if (scene.pipes._autoSpawnEnabled || scene.pipes.topPipes.length > 0) return;
    const scaledDelta = deltaMs * (scene.time?.timeScale ?? 1);
    scene.round._pipeSpawnWaitMs = (scene.round._pipeSpawnWaitMs ?? 0) + scaledDelta;
    if (scene.round._pipeSpawnWaitMs >= GAME_CONFIG.round.pipeSpawnDelayMs) {
        if (spawnPipeWave(scene)) {
            cancelPipeSpawnTimer(scene);
            scene.round._pipeSpawnWaitMs = 0;
        }
    }
}

/** @param {SceneContext} scene */
export function clearSpawnInvincibility(scene) {
    const { round } = scene;
    if (round.spawnInvincibleTimer) {
        round.spawnInvincibleTimer.remove(false);
        round.spawnInvincibleTimer = null;
    }
    round.spawnInvincible = false;
}

/** @param {SceneContext} scene @param {number} [durationMs] @param {number} [_pipeIndex] */
export function startSpawnInvincibility(
    scene,
    durationMs = GAME_CONFIG.round.spawnInvincibilityMs,
    _pipeIndex = 1
) {
    const { round } = scene;
    clearSpawnInvincibility(scene);
    round.spawnInvincible = true;
    round.spawnInvincibleTimer = scene.time.delayedCall(durationMs, () => {
        round.spawnInvincibleTimer = null;
        round.spawnInvincible = false;
        if (scene.bird?.sprite) scene.bird.sprite.setAlpha(1);
    });
}

/** @param {SceneContext} scene @param {number} _pipeCount */
export function onPipeSpawned(_scene, _pipeCount) {
    // Invincibilité hardcore : uniquement au début de manche (voir sceneBeginRound).
}

/** @param {SceneContext} scene */
export function checkScorePipes(scene) {
    const { round } = scene;
    scene.pipes.topPipes.forEach((pipe) => {
        if (!pipe.scored && birdClearedPipeForScore(scene.bird, pipe.x, scene.pipes.pipeWidth)) {
            pipe.scored = true;
            round.score++;
            scene.ui.updateScore(round.score);
            if (round.score === 1) {
                onTutorialFirstScore(scene);
            }
            scene.pipes.applySpeedForScore(round.score);
            updateSkyForScore(scene, round.score);
            playScoreFeedback(round.score, scene);
            handleScoreMilestones(scene, round.score);
            maybeCelebrateDailyGoal(scene);
            if (takeRivalVictory(scene, round.score)) scene.ui.showRivalBeaten?.();
            if (shouldNotifyRecord(round.score, round.roundHighScore, round.recordNotified)) {
                round.recordNotified = true;
                scene.ui.showRecordBroken();
            }
            notifyAchievementUnlocks(scene);
        }
    });
}
