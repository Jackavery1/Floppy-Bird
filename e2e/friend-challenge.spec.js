import { test, expect } from '@playwright/test';
import { startPlayingFromMenu, waitForGameReady } from './helpers/gameCoords.mjs';

test.describe('défi entre amis', () => {
    test('un lien partagé règle la difficulté et annonce le score à battre', async ({ page }) => {
        await page.goto('./?score=7&mode=hard');
        await expect(page.locator('#ui-announcer')).toContainText('Bats ton ami : 7 pts');
        await expect(page.locator('#a11y-diff-hard')).toHaveAttribute('aria-pressed', 'true');
    });

    test('un lien trafiqué ouvre le jeu normalement', async ({ page }) => {
        await page.goto('./?score=%3Cimg%3E&mode=toString');
        await expect(page.locator('#ui-announcer')).toContainText('Menu principal');
        await expect(page.locator('#ui-announcer')).not.toContainText('ami');
        await waitForGameReady(page, { hideLandscapeHint: true });
        await startPlayingFromMenu(page);
    });

    test('la page confidentialité s’ouvre', async ({ page }) => {
        await page.goto('./confidentialite.html');
        await expect(page.locator('h1').first()).toHaveText('Confidentialité');
    });
});
