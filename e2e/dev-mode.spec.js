import { test, expect } from '@playwright/test';
import { waitForGameReady } from './helpers/gameCoords.mjs';

test.describe('mode développeur', () => {
    test.beforeEach(({ page: _page }, testInfo) => {
        test.skip(/mobile-landscape/.test(testInfo.project.name), 'le jeu demande le portrait');
    });

    test('absent sans ?dev', async ({ page }) => {
        await waitForGameReady(page, { accueil: true });
        await expect(page.locator('#dev-bouton')).toHaveCount(0);
    });

    test('mène à une épreuve, un film, le mode sans fin et une autre sauvegarde', async ({
        page,
    }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        await page.goto('./?dev', { waitUntil: 'domcontentloaded' });
        await page.locator('#loading').waitFor({ state: 'hidden', timeout: 20_000 });
        const panneau = page.locator('#dev-panneau');
        const ouvrir = () => page.locator('#dev-bouton').click();
        const annonce = page.locator('#ui-announcer');

        await ouvrir();
        await panneau.getByLabel('Épreuve').selectOption({ label: 'Xylofaon · La gamme' });
        await panneau.getByRole('button', { name: 'Jouer' }).first().click();
        await expect(annonce).toContainText('Xylofaon, au xylophone');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(annonce).toContainText('La gamme');

        await ouvrir();
        await panneau.getByRole('button', { name: 'Gagner' }).click();
        await expect(page.locator('#legacy-fenetre')).toContainText('Réussi');

        await ouvrir();
        await panneau.getByLabel('Scène du film d’ouverture').selectOption({ index: 14 });
        await panneau.getByRole('button', { name: 'Lire d’ici' }).click();
        await expect(annonce).toContainText('le seul à être resté');

        await ouvrir();
        await panneau.getByRole('button', { name: 'Jouer' }).last().click();
        await expect
            .poll(() => page.evaluate(() => window.__FLOPPY_TEST__.getRoundScore()))
            .toBe(49);

        await ouvrir();
        await panneau.getByRole('button', { name: 'Tout gagné, Floppy trouvé' }).click();
        await expect(page.locator('#a11y-endless')).toBeAttached({ timeout: 20_000 });
        await expect(page.locator('#a11y-endless')).toBeVisible();

        await ouvrir();
        await panneau.getByRole('button', { name: 'Recommencer le jeu' }).click();
        await expect(page.locator('#a11y-endless')).toBeHidden({ timeout: 20_000 });
        await expect(page.locator('#a11y-adventure')).toBeVisible();
        const progression = () => localStorage.getItem('legacy-progression');
        expect(await page.evaluate(progression)).toBeNull();
        expect(erreurs).toEqual([]);
    });
});
