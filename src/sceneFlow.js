import { GAME_CONFIG } from './config.js';
import {
    GAME_STATE,
    canChangeDifficulty,
    canHandlePrimaryAction,
    canReturnToMenu,
    shouldStartGameOnPrimary,
} from './gameState.js';
import {
    toggleTrainingMode,
    toggleHardcoreMode,
    cycleTrainingSpeed as cycleTrainingSpeedMode,
} from './sceneModeSettings.js';
import { saveTrainingEnabled } from './trainingStorage.js';
import { saveHardcoreEnabled } from './hardcoreStorage.js';
import { cancelPipeSpawnTimer, clearSpawnInvincibility } from './sceneRound.js';
import { resetCoyoteTime } from './sceneCoyote.js';
import { requestJump } from './sceneJumpBuffer.js';
import { beginRound } from './sceneBeginRound.js';
import { getMenuPage } from './menuPage.js';
import { estClassique, persoChoisi } from './persos.js';
import { isModeOpen } from './unlocks.js';
import { openMainMenu } from './sceneMenuSync.js';
import {
    cancelResumeCountdown,
    isResumeCountdownActive,
    startResumeCountdown,
} from './resumeCountdown.js';
import { skipDyingToGameOver } from './sceneDeath.js';
import {
    clearPauseOverlay,
    enterPauseOverlay,
    exitGameOverForRound,
    exitMenuForRound,
    resumeFromPauseOverlay,
} from './sceneFlowOverlays.js';

export { applyPausedState, applyPlayingState } from './sceneFlowOverlays.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {SceneContext} scene */
export function resumeClock(scene) {
    scene.time.paused = false;
}

/** @param {SceneContext} scene */
export function showMenu(scene) {
    clearPauseOverlay(scene);
    openMainMenu(scene);
}

/** @param {SceneContext} scene */
export function startGame(scene) {
    scene.playMode = 'classic';
    scene.dailyChallengeMode = false;
    if (scene.state === GAME_STATE.MENU) {
        exitMenuForRound(scene);
        beginRound(scene, { resetBird: true });
    } else if (scene.state === GAME_STATE.GAME_OVER) {
        exitGameOverForRound(scene);
        beginRound(scene, { resetBird: true });
    }
}

/** @param {SceneContext} scene */
export function startDailyChallenge(scene) {
    if (scene.state !== GAME_STATE.MENU && scene.state !== GAME_STATE.GAME_OVER) return;
    scene.playMode = 'daily';
    scene.dailyChallengeMode = true;
    scene.trainingMode = false;
    saveTrainingEnabled(false);
    scene.hardcoreMode = false;
    saveHardcoreEnabled(false);
    if (scene.state === GAME_STATE.MENU) {
        exitMenuForRound(scene);
    } else {
        exitGameOverForRound(scene);
    }
    beginRound(scene, { resetBird: true });
}

/** @param {SceneContext} scene */
export function returnToMenu(scene) {
    if (!canReturnToMenu(scene.state)) return;
    cancelResumeCountdown(scene);
    resumeClock(scene);
    cancelPipeSpawnTimer(scene);
    clearSpawnInvincibility(scene);
    scene.round.jumpBufferFrames = 0;
    resetCoyoteTime(scene);
    clearPauseOverlay(scene);
    scene.ghost.finishRound(scene.round.score);
    scene.bird.reset(GAME_CONFIG.bird.startX, GAME_CONFIG.centerY);
    scene.pipes.reset();
    showMenu(scene);
}

/** @param {SceneContext} scene */
function openPause(scene) {
    enterPauseOverlay(scene, {
        onResume: () => {
            if (scene.state === GAME_STATE.PAUSED) togglePause(scene);
        },
        onMenu: () => returnToMenu(scene),
    });
}

/** @param {SceneContext} scene */
export function togglePause(scene) {
    if (scene._pauseToggleLock) return;
    scene._pauseToggleLock = true;
    try {
        if (scene.state === GAME_STATE.PLAYING) {
            openPause(scene);
        } else if (isResumeCountdownActive(scene)) {
            cancelResumeCountdown(scene);
            openPause(scene);
        } else if (scene.state === GAME_STATE.PAUSED) {
            startResumeCountdown(scene, () => resumeFromPauseOverlay(scene));
        }
    } finally {
        queueMicrotask(() => {
            scene._pauseToggleLock = false;
        });
    }
}

/** @param {SceneContext} scene */
function restartFromPrimary(scene) {
    if (scene.state === GAME_STATE.GAME_OVER && scene.playMode === 'daily') {
        startDailyChallenge(scene);
        return;
    }
    startGame(scene);
}

/** Sur l'accueil, les réglages du mode sans fin ne sont pas affichés : leurs touches ne font rien. */
function isEndlessPage(scene) {
    return scene.state !== GAME_STATE.MENU || getMenuPage() === 'endless';
}

/** @param {SceneContext} scene */
export function handlePrimaryAction(scene) {
    // Un appui pendant le décompte ne doit ni sauter ni rouvrir la pause.
    if (isResumeCountdownActive(scene)) return;
    if (scene.state === GAME_STATE.PAUSED) {
        togglePause(scene);
        return;
    }
    if (scene.state === GAME_STATE.DYING) {
        skipDyingToGameOver(scene);
        return;
    }
    if (!canHandlePrimaryAction(scene.state)) return;

    if (shouldStartGameOnPrimary(scene.state, scene.ui)) {
        if (scene.state === GAME_STATE.MENU && getMenuPage() === 'home') {
            scene.launchAdventure();
            return;
        }
        if (scene.state === GAME_STATE.MENU && !estClassique(persoChoisi())) {
            scene.launchFreePlay();
            return;
        }
        restartFromPrimary(scene);
        requestJump(scene);
    } else if (scene.state === GAME_STATE.PLAYING) {
        requestJump(scene);
    }
}

/** @param {SceneContext} scene */
export function changeDifficulty(scene, difficulty) {
    if (!canChangeDifficulty(scene.state) || !isEndlessPage(scene)) return;
    scene.difficulty = difficulty;
    scene.ui.updateDifficultyButtons(difficulty);
}

/** @param {SceneContext} scene */
export function toggleTraining(scene) {
    if (scene.state !== GAME_STATE.MENU || !isEndlessPage(scene)) return;
    toggleTrainingMode(scene);
}

/** @param {SceneContext} scene */
export function toggleHardcore(scene) {
    if (scene.state !== GAME_STATE.MENU || !isEndlessPage(scene)) return;
    toggleHardcoreMode(scene);
}

/** @param {SceneContext} scene */
export function cycleTrainingSpeed(scene) {
    if (scene.state !== GAME_STATE.MENU) return;
    cycleTrainingSpeedMode(scene);
}

/** @param {SceneContext} scene */
export function launchDailyChallenge(scene) {
    if (scene.state !== GAME_STATE.MENU && scene.state !== GAME_STATE.GAME_OVER) return;
    if (!isEndlessPage(scene) || !isModeOpen('daily')) return;
    startDailyChallenge(scene);
}
