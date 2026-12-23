import { test, expect } from '@playwright/test';
import { TOUCH_TARGETS } from '../src/ui/shared/uiLayout.js';
import {
    expectGameState,
    getCanvasBox,
    isMobilePortraitProject,
    pointerGameCoord,
    startPlayingFromMenu,
    waitForGameReady,
} from './helpers/gameCoords.mjs';
import { getGameplayEquity, holdBirdAtCenter, keepBirdAloft } from './helpers/testSeam.mjs';

/** Bugs de l'audit du 2026-12-22 : gestes réels, jamais de `force`. */
test.describe('régressions tactiles', () => {
    test('le saut part à l’appui, même au centre de l’écran', async ({
        page,
        context,
    }, testInfo) => {
        test.skip(
            testInfo.project.name !== 'chromium-mobile-portrait',
            'mesure faite par le protocole de Chromium'
        );
        await waitForGameReady(page);
        await startPlayingFromMenu(page, true);
        // Laisse retomber le saut de départ.
        await page.waitForTimeout(150);
        const { box } = await getCanvasBox(page);
        const cdp = await context.newCDPSession(page);
        await holdBirdAtCenter(page);
        await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
        });
        // Doigt toujours posé : le saut doit déjà avoir eu lieu.
        await expect
            .poll(async () => (await getGameplayEquity(page)).birdVelocityY)
            .toBeLessThan(0);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    });

    test('quitter la page met la partie en pause', async ({ page }, testInfo) => {
        test.skip(!isMobilePortraitProject(testInfo.project.name), 'mobile portrait uniquement');
        await waitForGameReady(page);
        await keepBirdAloft(page);
        await startPlayingFromMenu(page, true);
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
        await expectGameState(page, 'paused');
    });

    test('un toucher sur SON ou VIBRATION ne compte qu’une fois', async ({ page }, testInfo) => {
        test.skip(!isMobilePortraitProject(testInfo.project.name), 'mobile portrait uniquement');
        await waitForGameReady(page);
        const { menuOptions, menuHaptics, menuMute } = TOUCH_TARGETS;
        await pointerGameCoord(page, menuOptions.x, menuOptions.y, true);
        await expect(page.locator('#a11y-options-close')).toBeVisible();
        await pointerGameCoord(page, menuHaptics.x, menuHaptics.y, true);
        await pointerGameCoord(page, menuMute.x, menuMute.y, true);
        await page.waitForTimeout(400);
        const saved = await page.evaluate(() => [
            localStorage.getItem('floppy-bird-haptics'),
            localStorage.getItem('flappy-bird-volume'),
            localStorage.getItem('floppy-bird-training-time-scale'),
        ]);
        // Ouvrir OPTIONS ne doit pas toucher à la vitesse d'entraînement placée dessous.
        expect(saved).toEqual(['0', '0.5', null]);
    });
});
