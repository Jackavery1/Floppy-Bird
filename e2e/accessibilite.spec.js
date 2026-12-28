import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { waitForGameReady } from './helpers/gameCoords.mjs';

const fenetre = '#legacy-fenetre';
const progression = {
    vue: true,
    tuto: true,
    gagnes: ['riffbec-1', 'riffbec-2', 'riffbec-boss', 'final'],
    films: ['arrivee-riffbec'],
    passees: [],
    notes: { 'riffbec-1': 20 },
};

/** Aucun défaut connu d'axe sur ce qui est affiché. */
async function verifier(page, exceptions = []) {
    const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .disableRules(exceptions)
        .analyze();
    expect(
        violations.map(({ id, nodes }) => `${id} : ${nodes.map(({ html }) => html).join(' | ')}`)
    ).toEqual([]);
}

test.describe('accessibilité (axe)', () => {
    // Un service worker actif fait passer les requêtes à côté du faux serveur (page.route).
    test.use({ serviceWorkers: 'block' });

    test.beforeEach(async ({ page }, testInfo) => {
        test.skip(/mobile-landscape/.test(testInfo.project.name), 'le jeu demande le portrait');
        await page.addInitScript(
            (valeur) => localStorage.setItem('legacy-progression', valeur),
            JSON.stringify(progression)
        );
    });

    test('accueil et fenêtres de l’aventure', async ({ page }) => {
        await waitForGameReady(page, { accueil: true });
        await verifier(page);
        await page.locator('#a11y-endless').evaluate((bouton) => bouton.click());
        await verifier(page);
        await page.locator('#a11y-persos').evaluate((bouton) => bouton.click());
        await expect(page.locator(fenetre)).toContainText('Personnages');
        await verifier(page);
        await page.getByRole('button', { name: 'Valider' }).click();
        await page.keyboard.press('s');
        await expect(page.locator(fenetre)).toContainText('meilleures parties');
        await verifier(page);
        await page.getByRole('button', { name: 'Fermer' }).click();
        await page.keyboard.press('Escape');
        await page.locator('#a11y-adventure').evaluate((bouton) => bouton.click());
        await expect(page.locator(fenetre)).toContainText('La tournée des boss');
        await verifier(page);
        await page.getByRole('button', { name: /Riffbec/ }).click();
        await verifier(page);
        await page.getByRole('button', { name: /La répétition/ }).click();
        // En vol, deux doigts sur l'écran ne doivent pas zoomer ; le zoom revient hors partie.
        await verifier(page, ['meta-viewport']);
        await page.getByRole('button', { name: 'Pause' }).click();
        await verifier(page);
    });

    test('classement : lire, publier, refus', async ({ page }) => {
        const envois = [];
        await page.route('**/api/classement**', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({ json: { lignes: [{ nom: 'Ada', score: 41 }] } });
                return;
            }
            envois.push(route.request().postDataJSON());
            if (envois.length === 1) {
                await route.fulfill({ status: 400, json: { erreur: 'nom' } });
                return;
            }
            const lignes = [
                { nom: 'Joris', score: 52 },
                { nom: 'Ada', score: 41 },
            ];
            await route.fulfill({ json: { nom: 'Joris', rang: 1, lignes } });
        });
        await waitForGameReady(page, { accueil: true });
        await page.evaluate(() => window.__FLOPPY_TEST__.openLeaderboard(52));
        const classement = page.locator(fenetre);
        await expect(classement.locator('.scores-monde li')).toHaveText(['Ada41']);
        await verifier(page);

        await classement.getByRole('textbox').fill('Joris');
        await classement.getByRole('button', { name: 'Publier' }).click();
        await expect(classement.getByRole('status')).toContainText('Pseudo refusé');
        await classement.getByRole('button', { name: 'Publier' }).click();
        await expect(classement.getByRole('status')).toContainText('place 1');
        await expect(classement.locator('.scores-monde li')).toHaveText(['Joris52', 'Ada41']);
        expect(envois[1]).toMatchObject({ score: 52, nom: 'Joris', mode: 'classique' });
        await classement.getByRole('button', { name: 'Fermer' }).click();
        await expect(classement).toHaveCount(0);
    });

    test('la tournée des boss se lance et se recommence', async ({ page }) => {
        await waitForGameReady(page, { accueil: true });
        await page.locator('#a11y-adventure').evaluate((bouton) => bouton.click());
        await page.getByRole('checkbox', { name: 'Cœurs infinis' }).check();
        await page.getByRole('button', { name: 'La tournée des boss' }).click();
        // L'affiche du duel passe d'un appui, une fois lue.
        await page.waitForTimeout(600);
        await page.keyboard.press('Space');
        await expect(page.locator('#ui-announcer')).toContainText('Larsen');
        await page.getByRole('button', { name: 'Pause' }).click();
        await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        await expect(page.getByRole('checkbox', { name: 'Cœurs infinis' })).toBeChecked();
    });
});
