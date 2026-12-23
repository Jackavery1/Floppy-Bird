import { test, expect } from '@playwright/test';
import { waitForGameReady } from './helpers/gameCoords.mjs';

const fenetre = '#legacy-fenetre';

async function ouvrirAventure(page, progression) {
    if (progression) {
        await page.addInitScript((valeur) => {
            localStorage.setItem('legacy-progression', valeur);
        }, JSON.stringify(progression));
    }
    await waitForGameReady(page);
    // Le bouton HTML est posé sur celui du canvas : même place au doigt et au clavier.
    await page.locator('#a11y-adventure').evaluate((bouton) => bouton.click());
}

test.describe('mode aventure', () => {
    test('film, épreuve, pause, reprise et retour au menu', async ({ page }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        await ouvrirAventure(page);
        await expect(page.locator('#ui-announcer')).toContainText('héron');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('La répétition');

        await page.getByRole('button', { name: 'Pause' }).click();
        await expect(page.locator(fenetre)).toContainText('Pause');
        await page.getByRole('button', { name: 'Reprendre' }).click();
        await expect(page.locator(fenetre)).toHaveCount(0);
        await page.keyboard.press('Escape');
        await expect(page.locator(fenetre)).toContainText('Pause');

        await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        await expect(page.locator(`${fenetre} li`)).toHaveCount(8);
        await expect(page.getByRole('button', { name: 'Le concert' })).toBeDisabled();
        await page.locator(fenetre).getByRole('button', { name: 'Menu', exact: true }).click();
        await expect(page.locator('#ui-announcer')).toContainText('Menu principal');
        await expect(page.locator('.legacy-coin')).toHaveCount(0);
        expect(erreurs).toEqual([]);
    });

    test('après le boss, chaque monde se lance avec sa consigne', async ({ page }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        await ouvrirAventure(page, { vue: true, gagnes: ['riffbec-boss'], notes: {} });
        for (const [titre, consigne] of [
            ['La chaîne de montage', 'le sol ne blesse pas'],
            ['La coulée', 'relâche pour planer'],
            ['Le blizzard', 'regarde la neige'],
            ['La cale inondée', 'appuie pour plonger'],
            ['La fugue', 'changer de direction'],
            ['L’orage en bocal', 'il suit ta main'],
            ['Le grand bond', 'rebondir haut'],
        ]) {
            await page.getByRole('button', { name: titre }).click();
            await expect(page.locator('#ui-announcer')).toContainText(consigne);
            await page.getByRole('button', { name: 'Pause' }).click();
            await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        }
        expect(erreurs).toEqual([]);
    });
});
