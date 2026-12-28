import { describe, it, expect, vi } from 'vitest';
import { MENU_CONTROL_KEYS } from '../src/ui/a11y/uiDomAccessibilityDefs.js';
import { GAME_STATE } from '../src/gameState.js';
import { DIFFICULTY } from '../src/config.js';
import {
    showMenu,
    startGame,
    togglePause,
    handlePrimaryAction,
    changeDifficulty,
    toggleTraining,
    toggleHardcore,
    cycleTrainingSpeed,
    startDailyChallenge,
    applyPausedState,
    applyPlayingState,
    resumeClock,
    returnToMenu,
} from '../src/sceneFlow.js';
import { createRoundState } from '../src/roundState.js';

vi.mock('../src/trainingStorage.js', () => ({
    saveTrainingEnabled: vi.fn(),
    loadTrainingEnabled: vi.fn(() => false),
    loadBestTrainingScore: vi.fn(() => 0),
    loadTrainingTimeScale: vi.fn(() => 0.8),
    cycleTrainingTimeScale: vi.fn((v) => (v === 0.8 ? 1 : 0.8)),
    saveTrainingTimeScale: vi.fn(),
}));

vi.mock('../src/hardcoreStorage.js', () => ({
    saveHardcoreEnabled: vi.fn(),
}));

vi.mock('../src/textures/pipeTextures.js', () => ({
    ensurePipeTextures: vi.fn(),
}));

vi.mock('../src/tutorialStorage.js', () => ({
    loadTutorialComplete: vi.fn(() => true),
    loadTutorialProgress: vi.fn(() => 3),
    loadTutorialSeen: vi.fn(() => true),
    incrementRoundsStarted: vi.fn(() => 1),
}));

vi.mock('../src/highScores.js', () => ({
    loadHighScore: vi.fn(() => 25),
    loadBestScore: vi.fn(() => 0),
    loadBestScoreAny: vi.fn(() => 25),
    loadBestHardcoreScore: vi.fn(() => 0),
}));

vi.mock('../src/metaStorage.js', () => ({
    loadSelectedSkin: vi.fn(() => 'classic'),
}));

vi.mock('../src/sceneMenuSync.js', () => ({
    openMainMenu: vi.fn(),
    closeMenuPanelsForRoundStart: vi.fn(),
}));

// Ces tests portent sur la page « Sans fin » du menu.
vi.mock('../src/menuPage.js', async (original) => ({
    ...(await original()),
    getMenuPage: () => 'endless',
    menuPageControls: () => MENU_CONTROL_KEYS,
}));

describe('sceneFlow', () => {
    function makeScene(state = GAME_STATE.MENU) {
        return {
            state,
            round: createRoundState(),
            difficulty: DIFFICULTY.NORMAL,
            trainingMode: false,
            hardcoreMode: false,
            playMode: 'classic',
            dailyChallengeMode: false,
            dailyGoal: 0,
            activeSkinId: 'classic',
            time: { timeScale: 1, paused: false, delayedCall: vi.fn(() => ({ remove: vi.fn() })) },
            game: { canvas: null },
            bird: {
                reset: vi.fn(),
                applyDifficulty: vi.fn(),
                setSkin: vi.fn(),
                sprite: { setAlpha: vi.fn() },
            },
            pipes: {
                reset: vi.fn(),
                setDailySeed: vi.fn(),
                setGapJitterSeed: vi.fn(),
                setSpawnHandler: vi.fn(),
                applyRoundDifficulty: vi.fn(),
            },
            ghost: { beginRound: vi.fn(), finishRound: vi.fn() },
            ui: {
                showMenu: vi.fn(() => []),
                clearOverlay: vi.fn(),
                setOverlay: vi.fn(),
                createScoreDisplay: vi.fn(),
                createInGameControls: vi.fn(),
                refreshHighScore: vi.fn(),
                highScore: 0,
                updateDifficultyButtons: vi.fn(),
                updateTrainingLabel: vi.fn(),
                updateTrainingSpeedLabel: vi.fn(),
                updateHardcoreLabel: vi.fn(),
                refreshHardcoreLockState: vi.fn(),
                showJumpTutorial: vi.fn(),
                showDailyGoalBrief: vi.fn(),
                showPause: vi.fn(() => ({ elements: [{ destroy: vi.fn() }] })),
            },
            toggleTraining: vi.fn(function toggle() {
                toggleTraining(this);
            }),
            toggleHardcore: vi.fn(function toggle() {
                toggleHardcore(this);
            }),
            launchDailyChallenge: vi.fn(function launch() {
                startDailyChallenge(this);
            }),
        };
    }

    it('showMenu remet l’état MENU', async () => {
        const { openMainMenu } = await import('../src/sceneMenuSync.js');
        const scene = makeScene(GAME_STATE.PLAYING);
        showMenu(scene);
        expect(openMainMenu).toHaveBeenCalledWith(scene);
    });

    it('returnToMenu depuis game over nettoie puis affiche le menu', async () => {
        const { openMainMenu } = await import('../src/sceneMenuSync.js');
        const scene = makeScene(GAME_STATE.GAME_OVER);
        scene.returnToMenu = function () {
            returnToMenu(this);
        };
        returnToMenu(scene);
        expect(openMainMenu).toHaveBeenCalledWith(scene);
    });

    it('startGame depuis le menu lance un round', async () => {
        const { closeMenuPanelsForRoundStart } = await import('../src/sceneMenuSync.js');
        const scene = makeScene(GAME_STATE.MENU);
        startGame(scene);
        expect(closeMenuPanelsForRoundStart).toHaveBeenCalledWith(scene);
        expect(scene.ui.clearOverlay).toHaveBeenCalledWith('menu');
        expect(scene.state).toBe(GAME_STATE.PLAYING);
    });

    it('togglePause bascule PLAYING ↔ PAUSED', async () => {
        const scene = makeScene(GAME_STATE.PLAYING);
        scene.togglePause = function () {
            togglePause(this);
        };
        togglePause(scene);
        expect(scene.state).toBe(GAME_STATE.PAUSED);
        expect(scene.time.paused).toBe(true);
        await Promise.resolve();
        vi.useFakeTimers();
        togglePause(scene);
        expect(scene.state).toBe(GAME_STATE.PAUSED);
        vi.advanceTimersByTime(3000);
        vi.useRealTimers();
        expect(scene.state).toBe(GAME_STATE.PLAYING);
        expect(scene.time.paused).toBe(false);
    });

    it('togglePause ignore un second appel synchrone (anti double-tap)', () => {
        const scene = makeScene(GAME_STATE.PLAYING);
        togglePause(scene);
        togglePause(scene);
        expect(scene.state).toBe(GAME_STATE.PAUSED);
        expect(scene.time.paused).toBe(true);
    });

    it('handlePrimaryAction reprend la pause sans sauter', () => {
        const scene = makeScene(GAME_STATE.PAUSED);
        scene.time.paused = true;
        scene.togglePause = function () {
            togglePause(this);
        };
        vi.useFakeTimers();
        handlePrimaryAction(scene);
        // Un second appui pendant le décompte est sans effet.
        handlePrimaryAction(scene);
        expect(scene.state).toBe(GAME_STATE.PAUSED);
        vi.advanceTimersByTime(3000);
        vi.useRealTimers();
        expect(scene.state).toBe(GAME_STATE.PLAYING);
        expect(scene.round.jumpBufferFrames).toBe(0);
    });

    it('changeDifficulty met à jour la difficulté au menu', () => {
        const scene = makeScene(GAME_STATE.MENU);
        changeDifficulty(scene, DIFFICULTY.HARD);
        expect(scene.difficulty).toBe(DIFFICULTY.HARD);
    });

    it('toggleTraining bascule le mode entraînement au menu', () => {
        const scene = makeScene(GAME_STATE.MENU);
        toggleTraining(scene);
        expect(scene.trainingMode).toBe(true);
    });

    it('toggleHardcore bascule le mode hardcore au menu', () => {
        const scene = makeScene(GAME_STATE.MENU);
        toggleHardcore(scene);
        expect(scene.hardcoreMode).toBe(true);
    });

    it('startDailyChallenge lance une manche daily', () => {
        const scene = makeScene(GAME_STATE.MENU);
        startDailyChallenge(scene);
        expect(scene.playMode).toBe('daily');
        expect(scene.dailyChallengeMode).toBe(true);
        expect(scene.state).toBe(GAME_STATE.PLAYING);
    });

    it('toggleTraining désactive le hardcore (exclusifs)', async () => {
        const { saveHardcoreEnabled } = await import('../src/hardcoreStorage.js');
        const scene = makeScene(GAME_STATE.MENU);
        scene.hardcoreMode = true;
        toggleTraining(scene);
        expect(scene.trainingMode).toBe(true);
        expect(scene.hardcoreMode).toBe(false);
        expect(saveHardcoreEnabled).toHaveBeenCalledWith(false);
    });

    it('toggleHardcore désactive l’entraînement (exclusifs)', async () => {
        const { saveTrainingEnabled } = await import('../src/trainingStorage.js');
        const scene = makeScene(GAME_STATE.MENU);
        scene.trainingMode = true;
        toggleHardcore(scene);
        expect(scene.hardcoreMode).toBe(true);
        expect(scene.trainingMode).toBe(false);
        expect(saveTrainingEnabled).toHaveBeenCalledWith(false);
    });

    it('cycleTrainingSpeed cyclera la vitesse au menu', async () => {
        const { cycleTrainingTimeScale, saveTrainingTimeScale } =
            await import('../src/trainingStorage.js');
        const scene = makeScene(GAME_STATE.MENU);
        scene.trainingTimeScale = 0.8;
        cycleTrainingSpeed(scene);
        expect(cycleTrainingTimeScale).toHaveBeenCalledWith(0.8);
        expect(saveTrainingTimeScale).toHaveBeenCalledWith(1);
        expect(scene.trainingTimeScale).toBe(1);
    });

    it('cycleTrainingSpeed ignore hors menu', async () => {
        const { cycleTrainingTimeScale } = await import('../src/trainingStorage.js');
        vi.mocked(cycleTrainingTimeScale).mockClear();
        const scene = makeScene(GAME_STATE.PLAYING);
        scene.trainingTimeScale = 0.8;
        cycleTrainingSpeed(scene);
        expect(cycleTrainingTimeScale).not.toHaveBeenCalled();
    });

    it('handlePrimaryAction démarre la partie depuis le menu', () => {
        const scene = makeScene(GAME_STATE.MENU);
        handlePrimaryAction(scene);
        expect(scene.ui.clearOverlay).toHaveBeenCalledWith('menu');
        expect(scene.state).toBe(GAME_STATE.PLAYING);
    });

    it('handlePrimaryAction rejoue le défi daily depuis le game over', () => {
        const scene = makeScene(GAME_STATE.GAME_OVER);
        scene.playMode = 'daily';
        scene.dailyChallengeMode = true;
        handlePrimaryAction(scene);
        expect(scene.ui.clearOverlay).toHaveBeenCalledWith('gameOver');
        expect(scene.playMode).toBe('daily');
        expect(scene.state).toBe(GAME_STATE.PLAYING);
    });

    it('applyPausedState met en pause', () => {
        const scene = makeScene(GAME_STATE.PLAYING);
        applyPausedState(scene);
        expect(scene.state).toBe(GAME_STATE.PAUSED);
        expect(scene.time.paused).toBe(true);
    });

    it('applyPlayingState reprend', () => {
        const scene = makeScene(GAME_STATE.PLAYING);
        applyPausedState(scene);
        applyPlayingState(scene);
        expect(scene.state).toBe(GAME_STATE.PLAYING);
        expect(scene.time.paused).toBe(false);
    });

    it('resumeClock débloque le timer sans changer l’état', () => {
        const scene = makeScene(GAME_STATE.PLAYING);
        scene.time.paused = true;
        resumeClock(scene);
        expect(scene.time.paused).toBe(false);
        expect(scene.state).toBe(GAME_STATE.PLAYING);
    });
});
