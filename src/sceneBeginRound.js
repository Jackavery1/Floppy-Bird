import { ouvrirPartie } from './classement/service.js';
import { playMusic } from './audio.js';
import { resetSky } from './skyThemes.js';
import { GAME_CONFIG, getDifficultyForRound } from './config.js';
import { getDailyChallengeSeed, getDailyChallengeGoal } from './dailyChallenge.js';
import { applyDailyRoundDifficulty } from './dailyChallengeDifficulty.js';
import { getRival, isRivalRound } from './friendChallenge.js';
import { GAME_STATE } from './gameState.js';
import { loadHighScore } from './highScores.js';
import {
    showTutorialForProgress,
    showHardcoreTutorialIfNeeded,
    showTrainingTutorialIfNeeded,
} from './tutorialProgress.js';
import { incrementRoundsStarted } from './tutorialStorage.js';
import { applyTrainingTimeScale } from './sceneBootstrap.js';
import { resetCoyoteTime } from './sceneCoyote.js';
import { resolvePlaySkin } from './playSkin.js';
import { Utils } from './utils.js';
import { ensurePipeTextures } from './textures/index.js';
import {
    cancelPipeSpawnTimer,
    scheduleFirstPipe,
    clearSpawnInvincibility,
    startSpawnInvincibility,
    onPipeSpawned,
} from './sceneRound.js';
import { preloadGameOverUI } from './ui/gameOver/uiGameOverLoader.js';
import { announceRoundStarted } from './sceneA11ySync.js';
import { resetScoreAnnounceState } from './sceneScoreAnnounce.js';
import { clearStaleOverlays } from './sceneFlowOverlays.js';
import { syncShellGameState } from './shellGameState.js';
import { snapshotUnlockedSkins } from './metaAchievements.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {SceneContext} scene @returns {import('./audioMusic.js').TrackId} */
function trackForRound(scene) {
    if (scene.playMode === 'daily') return 'defi';
    return scene.hardcoreMode ? 'hardcore' : 'jeu';
}

/** @param {SceneContext} scene @param {{ resetBird?: boolean }} [opts] */
export function beginRound(scene, { resetBird = false } = {}) {
    preloadGameOverUI().catch(() => {});
    clearStaleOverlays(scene);
    cancelPipeSpawnTimer(scene);
    clearSpawnInvincibility(scene);
    scene.round.resetForRound();
    snapshotUnlockedSkins(scene);
    resetScoreAnnounceState();
    resetCoyoteTime(scene);

    const skinId = resolvePlaySkin(scene);
    scene.activeSkinId = skinId;

    if (scene.playMode === 'daily') {
        scene.dailyChallengeMode = true;
        scene.dailyGoal = getDailyChallengeGoal(scene.difficulty);
    } else {
        scene.dailyChallengeMode = false;
        scene.dailyGoal = 0;
    }

    if (resetBird) {
        incrementRoundsStarted();
        scene.bird.reset(GAME_CONFIG.bird.startX, GAME_CONFIG.centerY);
        scene.bird.setSkin(skinId);
        // Le menu le cache.
        scene.bird.sprite?.setVisible?.(true);
    }

    scene.pipes.reset();
    scene.pipes.setSpawnHandler((count) => onPipeSpawned(scene, count));
    scene.round.gapJitterSeed = scene.dailyChallengeMode ? 0 : Utils.randomInt(1, 0x7fffffff);
    if (scene.dailyChallengeMode) {
        scene.pipes.setDailySeed(getDailyChallengeSeed());
    } else {
        scene.pipes.setDailySeed(null);
    }
    scene.pipes.setGapJitterSeed(scene.round.gapJitterSeed);

    let roundDiff = getDifficultyForRound(scene.difficulty, scene.hardcoreMode);
    if (scene.playMode === 'daily') {
        roundDiff = applyDailyRoundDifficulty(roundDiff, skinId);
    }
    scene.pipes.applyRoundDifficulty(roundDiff);
    scene.bird.applyDifficulty(roundDiff);

    const roundHigh = loadHighScore(scene.difficulty, scene.hardcoreMode, skinId);
    scene.ui.highScore = roundHigh;
    scene.round.roundHighScore = roundHigh;
    scene.ui.createScoreDisplay();
    scene.ui.createInGameControls({
        trainingMode: scene.trainingMode,
        hardcoreMode: scene.hardcoreMode,
        dailyMode: scene.playMode === 'daily',
        dailyGoal: scene.dailyGoal,
        activeSkinId: skinId,
        onPause: () => scene.togglePause(),
        onJump: () => scene.handlePrimaryAction(),
    });

    resetSky(scene);
    playMusic(trackForRound(scene), { restart: true });

    ensurePipeTextures(scene);
    scene.state = GAME_STATE.PLAYING;
    scene.round.startedAt = scene.time?.now ?? 0;
    syncShellGameState(GAME_STATE.PLAYING);
    ouvrirPartie(scene);
    announceRoundStarted(scene);
    scene.time.paused = false;
    scheduleFirstPipe(scene);

    if (scene.playMode === 'daily') {
        startSpawnInvincibility(scene, GAME_CONFIG.daily.spawnInvincibilityMs);
    } else if (!scene.hardcoreMode) {
        startSpawnInvincibility(scene);
    } else {
        startSpawnInvincibility(scene, GAME_CONFIG.round.hardcoreSpawnInvincibilityMs);
    }
    applyTrainingTimeScale(scene);
    showTutorialForProgress(scene);
    showHardcoreTutorialIfNeeded(scene);
    showTrainingTutorialIfNeeded(scene);
    if (scene.dailyChallengeMode && scene.dailyGoal > 0) {
        scene.ui.showDailyGoalBrief(scene.dailyGoal);
    }
    if (isRivalRound(scene)) scene.ui.showRivalGoal?.(getRival().score);
    if (scene.trainingMode) {
        scene.ghost.beginRound({ record: true });
    }
}
