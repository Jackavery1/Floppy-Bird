import { test, expect } from '@playwright/test';
import { waitForGameReady } from './helpers/gameCoords.mjs';
import { simulateSkinUnlockAtScore } from './helpers/testSeam.mjs';

test.describe('déblocage skin', () => {
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => localStorage.clear());
    });

    test('un très grand score fait sortir l’oiseau caché, avec une seule annonce', async ({
        page,
    }, testInfo) => {
        test.skip(testInfo.project.name !== 'chromium-desktop', 'desktop uniquement');
        await waitForGameReady(page);

        const result = await simulateSkinUnlockAtScore(page, 50);
        expect(result).toBeTruthy();
        expect(result.after.length).toBeGreaterThan(result.before.length);
        expect(result.newly.map((n) => n.kind)).toEqual(['secret']);
    });
});
