import { DIFFICULTY } from './config.js';
import { GAME_STATE, canReturnToMenu, canTogglePause, isMenuPanelOpen } from './gameState.js';
import { resumeAudio } from './audio.js';
import { getMenuPage } from './menuPage.js';
import { openMenuPage } from './ui/menu/uiMenuPages.js';
import { skipTutorialIfActive } from './tutorialProgress.js';
import { loadTutorialComplete } from './tutorialStorage.js';
import { MENU_SECONDARY_HIT, UI_LAYOUT } from './ui/shared/uiLayout.js';
import { setAccessibilityEscapeHandler } from './ui/a11y/uiDomAccessibilityFocusTrap.js';

/** @typedef {import('./sceneTypes.js').SceneContext} SceneContext */

/** @param {{ y?: number, worldY?: number }} pointer */
function isMenuSecondaryRowPointer(pointer) {
    const y = pointer?.worldY ?? pointer?.y;
    if (typeof y !== 'number') return false;
    return y >= UI_LAYOUT.menu.menuRow - MENU_SECONDARY_HIT;
}

/** @param {SceneContext} scene */
function handleEscapeKey(scene) {
    if (scene.state === GAME_STATE.MENU) {
        const panelOpen = scene.ui?._optionsOpen || scene.ui?._scoresOpen || scene.ui?._skinsOpen;
        if (panelOpen) {
            scene.ui.closeAllMenuPanels();
            return;
        }
        if (getMenuPage() === 'endless') openMenuPage(scene, 'home');
        return;
    }
    if (canTogglePause(scene.state)) scene.togglePause();
}

/** @param {SceneContext} scene */
export function setupSceneInput(scene) {
    const onEndlessPage = () => scene.state === GAME_STATE.MENU && getMenuPage() === 'endless';
    setAccessibilityEscapeHandler(() => handleEscapeKey(scene));

    scene.input.keyboard.on('keydown-SPACE', (event) => {
        if (event?.repeat) return;
        scene.handlePrimaryAction();
    });

    scene.input.on('pointerdown', (pointer) => {
        resumeAudio();
        const hits = scene.input.hitTestPointer(pointer);
        if (hits.some((obj) => obj.input?.enabled)) return;
        if (scene.state === GAME_STATE.MENU && isMenuPanelOpen(scene.ui)) return;
        if (scene.state === GAME_STATE.MENU && isMenuSecondaryRowPointer(pointer)) return;
        scene.handlePrimaryAction();
    });

    scene.input.keyboard.on('keydown-ESC', () => {
        handleEscapeKey(scene);
    });

    scene.input.keyboard.on('keydown-M', () => {
        if (canReturnToMenu(scene.state)) scene.returnToMenu();
    });

    scene.input.keyboard.on('keydown-ONE', () => scene.changeDifficulty(DIFFICULTY.EASY));
    scene.input.keyboard.on('keydown-TWO', () => scene.changeDifficulty(DIFFICULTY.NORMAL));
    scene.input.keyboard.on('keydown-THREE', () => scene.changeDifficulty(DIFFICULTY.HARD));
    scene.input.keyboard.on('keydown-T', () => scene.toggleTraining());
    scene.input.keyboard.on('keydown-H', () => scene.toggleHardcore());
    scene.input.keyboard.on('keydown-D', () => {
        if (scene.state === GAME_STATE.MENU || scene.state === GAME_STATE.GAME_OVER) {
            scene.launchDailyChallenge();
        }
    });
    scene.input.keyboard.on('keydown-A', () => scene.launchAdventure());
    scene.input.keyboard.on('keydown-O', () => {
        if (scene.state === GAME_STATE.MENU) scene.ui.toggleMenuOptionsPanel();
    });
    scene.input.keyboard.on('keydown-S', () => {
        if (onEndlessPage()) scene.ui.toggleMenuScoresPanel();
    });
    scene.input.keyboard.on('keydown-K', () => {
        if (onEndlessPage()) scene.ui.toggleMenuSkinsPanel();
    });

    scene.input.keyboard.on('keydown-P', () => {
        if (scene.state === GAME_STATE.PLAYING && !loadTutorialComplete()) {
            skipTutorialIfActive(scene);
        }
    });

    scene.input.keyboard.on('keydown-LEFT', () => {
        if (scene.state === GAME_STATE.MENU && scene.ui?._skinsOpen) {
            scene.ui.cycleMenuSkin(-1);
        }
    });

    scene.input.keyboard.on('keydown-RIGHT', () => {
        if (scene.state === GAME_STATE.MENU && scene.ui?._skinsOpen) {
            scene.ui.cycleMenuSkin(1);
        }
    });
}
