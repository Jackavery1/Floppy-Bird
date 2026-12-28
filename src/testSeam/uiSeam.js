import { STORAGE_KEYS } from '../storageKeys.js';
import { openMenuPage } from '../ui/menu/uiMenuPages.js';
import { setupGameOverAccessibility } from '../ui/a11y/uiDomAccessibilityFlows.js';
import { preloadGameOverUI } from '../ui/gameOver/uiGameOverLoader.js';
import { isHapticsEnabled } from '../haptics.js';

/** @param {() => import('../sceneTypes.js').SceneContext | undefined} getScene */
export function createUiSeam(getScene) {
    return {
        forceGameOver: (opts = {}) => {
            const { isDaily = false } = opts;
            const scene = getScene();
            if (!scene) return Promise.resolve();
            const dailyGoal = isDaily ? 5 : 0;
            return preloadGameOverUI().then(() => {
                scene.state = 'gameover';
                // Comme en vrai : le menu n'est plus sous le panneau de fin.
                scene.ui.clearOverlay('menu');
                scene.ui.clearOverlay('gameOver');
                const { elements } = scene.ui.showGameOver({
                    finalScore: scene.round.score,
                    leaderboardData: { entries: [], highlightId: null },
                    fadeIn: false,
                    isNewRecord: false,
                    hardcoreMode: scene.hardcoreMode,
                    dailyGoal,
                });
                scene.ui.setOverlay('gameOver', elements);
                setupGameOverAccessibility(scene, {
                    score: scene.round.score,
                    isDaily,
                });
            });
        },
        getGameOverRestartLabel: () => getScene()?.ui?._restartBtnText?.text ?? null,
        /** Ouvre la page « Sans fin » du menu, comme pour un joueur qui a déjà battu les premiers boss. */
        openEndlessPage: () => {
            localStorage.setItem(STORAGE_KEYS.veteran, '1');
            openMenuPage(getScene(), 'endless');
        },
        /** Le classement n'est actif que sur Vercel : le test ouvre sa fenêtre lui-même. */
        openLeaderboard: async (score) => {
            const { ouvrirFenetreScores } = await import('../fenetres/scores.js');
            const tableau = { mode: 'classique', difficulte: 'normal' };
            const partie = { tableau, publiee: false, jeton: Promise.resolve('jeton') };
            ouvrirFenetreScores({
                scene: getScene(),
                perso: 'riffbec',
                difficulte: 'normal',
                hardcore: false,
                partie,
                score,
                enLigne: true,
            });
        },
        getMenuPanels: () => {
            const scene = getScene();
            const ui = scene?.ui;
            if (!ui) return null;
            return {
                options: Boolean(ui._optionsOpen),
                difficulty: scene.difficulty ?? null,
                trainingMode: Boolean(scene.trainingMode),
                hardcoreMode: Boolean(scene.hardcoreMode),
                hapticsEnabled: isHapticsEnabled(),
                dailyChallengeMode: Boolean(scene.dailyChallengeMode),
                firstRunHintVisible: Boolean(ui._firstRunHint?.visible),
                firstRunHintText: ui._firstRunHint?.text ?? null,
            };
        },
        getOptionsPanel: () => {
            const ui = getScene()?.ui;
            if (!ui) return null;
            const sectionVisible = (section) => Boolean(section?.[0]?.visible);
            const settings = sectionVisible(ui._optionsSettingsElements);
            return {
                open: Boolean(ui._optionsOpen),
                tab: ui._optionsActiveTab ?? null,
                controls: sectionVisible(ui._optionsControlsElements),
                preferences: settings,
                settings,
            };
        },
        getHudBannerText: (key) => {
            const banner = getScene()?.ui?.[key];
            return banner?.text ?? null;
        },
    };
}
