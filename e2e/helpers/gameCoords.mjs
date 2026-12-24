import { expect } from '@playwright/test';
import { GAME_CONFIG } from '../../src/config.js';
import { TOUCH_TARGETS } from '../../src/ui/shared/uiLayout.js';
import { getTestState, keepBirdAloft, waitForTestSeamReady, waitForScoreHud } from './testSeam.mjs';

export async function getCanvasBox(page) {
    const canvas = page.locator('#game-container canvas');
    await canvas.waitFor({ state: 'visible', timeout: 15_000 });
    const box = await canvas.boundingBox();
    if (!box) throw new Error('Canvas introuvable');
    return { canvas, box };
}

/**
 * Doigt ou souris à une position du jeu. Vise l'écran et non le canvas : le navigateur choisit
 * lui-même l'élément touché, comme pour un vrai joueur.
 * @param {boolean} usesTouch
 */
export async function pointerGameCoord(page, gameX, gameY, usesTouch) {
    const { box } = await getCanvasBox(page);
    const x = box.x + gameX * (box.width / GAME_CONFIG.width);
    const y = box.y + gameY * (box.height / GAME_CONFIG.height);
    if (usesTouch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
}

/** @param {boolean} usesTouch @param {{ attempts?: number }} [opts] */
async function pointerUntilState(page, gameX, gameY, usesTouch, expectedState, opts = {}) {
    const attempts = opts.attempts ?? 3;
    for (let attempt = 0; attempt < attempts; attempt++) {
        await pointerGameCoord(page, gameX, gameY, usesTouch);
        const state = await getTestState(page);
        if (state === expectedState) return;
        if (attempt < attempts - 1) {
            await page.waitForTimeout(150);
        }
    }
}

const LANDSCAPE_HINT_HIDE_CSS =
    '#landscape-hint { display: none !important; pointer-events: none !important; }';

export async function hideLandscapeHint(page) {
    await page.addInitScript((css) => {
        const inject = () => {
            if (document.getElementById('e2e-hide-landscape')) return;
            const style = document.createElement('style');
            style.id = 'e2e-hide-landscape';
            style.textContent = css;
            (document.head || document.documentElement).appendChild(style);
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', inject);
        } else {
            inject();
        }
    }, LANDSCAPE_HINT_HIDE_CSS);
}

export async function dismissLandscapeHint(page) {
    await page.evaluate(() => {
        const hint = document.getElementById('landscape-hint');
        if (hint) {
            hint.style.setProperty('display', 'none', 'important');
            hint.style.setProperty('pointer-events', 'none', 'important');
        }
    });
}

/** `accueil` : rester sur l'accueil, au lieu d'ouvrir la page « Sans fin ». */
export async function waitForGameReady(
    page,
    { hideLandscapeHint: hideLandscape = false, accueil = false } = {}
) {
    if (hideLandscape) await hideLandscapeHint(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    if (hideLandscape) await dismissLandscapeHint(page);
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 20_000 });
    await waitForTestSeamReady(page, 20_000);
    await getCanvasBox(page);
    if (!accueil) await page.evaluate(() => window.__FLOPPY_TEST__.openEndlessPage());
}

export async function expectGameState(page, state, timeout = 8_000) {
    // Sans appui, l'oiseau tombe en une seconde : regarder souvent, pour ne rien manquer.
    const intervals = [50, 100, 200];
    await expect.poll(async () => getTestState(page), { timeout, intervals }).toBe(state);
}

/** @param {boolean} usesTouch */
export async function startPlayingFromMenu(page, usesTouch) {
    if (!usesTouch) {
        await page.keyboard.press('Space');
        await expectGameState(page, 'playing');
        return;
    }
    const a11yStart = page.locator('#a11y-start');
    if (await a11yStart.isVisible()) {
        await a11yStart.click();
    } else {
        const { menuStart } = TOUCH_TARGETS;
        await pointerGameCoord(page, menuStart.x, menuStart.y, true);
    }
    await expectGameState(page, 'playing');
}

/** @param {boolean} usesTouch */
export async function replayFromGameOver(page, usesTouch) {
    if (usesTouch) {
        const { gameOverRestart } = TOUCH_TARGETS;
        await pointerGameCoord(page, gameOverRestart.x, gameOverRestart.y, true);
    } else {
        await page.keyboard.press('Space');
    }
    await expectGameState(page, 'playing');
}

/** @param {boolean} usesTouch */
export async function openPauseFromPlaying(page, usesTouch) {
    await keepBirdAloft(page);
    if (!usesTouch) {
        await page.keyboard.press('Escape');
    } else {
        await page.locator('#a11y-pause').waitFor({ state: 'visible', timeout: 5_000 });
        const { pauseButton } = TOUCH_TARGETS;
        await pointerGameCoord(page, pauseButton.x, pauseButton.y, true);
    }
    await expectGameState(page, 'paused');
}

/** @param {boolean} usesTouch */
export async function returnToMenuFromPause(page, usesTouch) {
    await expectGameState(page, 'paused');
    const { pauseMenu } = TOUCH_TARGETS;
    await pointerUntilState(page, pauseMenu.x, pauseMenu.y, usesTouch, 'menu');
    await expectGameState(page, 'menu');
}

/** @param {boolean} usesTouch */
export async function enterPausedFromPlaying(page, usesTouch) {
    await startPlayingFromMenu(page, usesTouch);
    if (usesTouch) {
        await waitForScoreHud(page, 5_000);
    }
    await openPauseFromPlaying(page, usesTouch);
}

export function projectUsesTouch(testInfo) {
    return testInfo.project.use.hasTouch ?? false;
}

export function isMobileLandscapeProject(projectName) {
    return projectName === 'chromium-mobile-landscape' || projectName === 'webkit-mobile-landscape';
}

export function isMobilePortraitProject(projectName) {
    return projectName === 'chromium-mobile-portrait' || projectName === 'webkit-mobile-portrait';
}

export async function landscapeHintCoversCanvas(page) {
    return page.evaluate(() => {
        const hint = document.getElementById('landscape-hint');
        const canvas = document.querySelector('#game-container canvas');
        if (!hint || !canvas) return false;
        const style = getComputedStyle(hint);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const canvasRect = canvas.getBoundingClientRect();
        const x = canvasRect.left + canvasRect.width / 2;
        const y = canvasRect.top + canvasRect.height * 0.48;
        const top = document.elementFromPoint(x, y);
        return top === hint || hint.contains(top);
    });
}
