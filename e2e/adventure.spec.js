import { test, expect } from '@playwright/test';
import { waitForGameReady } from './helpers/gameCoords.mjs';

const fenetre = '#legacy-fenetre';

async function ouvrirAventure(page, progression) {
    if (progression) {
        await page.addInitScript((valeur) => {
            localStorage.setItem('legacy-progression', valeur);
        }, JSON.stringify(progression));
    }
    await waitForGameReady(page, { accueil: true });
    // Le bouton HTML est posé sur celui du canvas : même place au doigt et au clavier.
    await page.locator('#a11y-adventure').evaluate((bouton) => bouton.click());
}

test.describe('mode aventure', () => {
    test.beforeEach(({ page: _page }, testInfo) => {
        test.skip(/mobile-landscape/.test(testInfo.project.name), 'le jeu demande le portrait');
    });

    test('coucher le téléphone met l’épreuve en pause', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'chromium-mobile-portrait', 'téléphone uniquement');
        await ouvrirAventure(page, { vue: true, tuto: true, films: ['arrivee-riffbec'] });
        await page.getByRole('button', { name: /Riffbec/ }).click();
        await page.getByRole('button', { name: 'La répétition' }).click();
        await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(page.locator('#landscape-hint')).toBeVisible();
        await page.setViewportSize({ width: 390, height: 844 });
        await expect(page.locator(fenetre)).toContainText('Pause');
    });

    test('nouvelle aventure, puis retour à la première', async ({ page }) => {
        await ouvrirAventure(page, {
            vue: true,
            tuto: true,
            gagnes: ['riffbec-1', 'riffbec-2'],
            etoiles: { 'riffbec-1': 7 },
            films: ['arrivee-riffbec'],
        });
        await page.getByRole('button', { name: 'Nouvelle aventure' }).click();
        await expect(page.locator(fenetre)).toContainText('tu pourras la reprendre');
        await page.getByRole('button', { name: 'Commencer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('le pays de la musique');
        // Le film d'ouverture, puis Riffbec se présente : pas de tutoriel la deuxième fois.
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('le guitariste de la bande');
        await page.getByRole('button', { name: 'Passer' }).click();
        await page.getByRole('button', { name: 'Pause' }).click();
        await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        await expect(page.locator('.legacy-total')).toContainText('★ 0');
        await page.getByRole('button', { name: /Reprendre l’autre aventure/ }).click();
        await expect(page.locator('.legacy-total')).toContainText('★ 4');
    });

    test('film, épreuve, pause, reprise et retour au menu', async ({ page }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        await ouvrirAventure(page);
        await expect(page.locator('#ui-announcer')).toContainText('le pays de la musique');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('battre des ailes');
        await page.getByRole('button', { name: 'Pause' }).click();
        await page.getByRole('button', { name: 'Passer le tutoriel' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('le guitariste de la bande');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('La répétition');

        await page.getByRole('button', { name: 'Pause' }).click();
        await expect(page.locator(fenetre)).toContainText('Pause');
        await page.getByRole('button', { name: 'Reprendre' }).click();
        await expect(page.locator(fenetre)).toHaveCount(0);
        await page.keyboard.press('Escape');
        await expect(page.locator(fenetre)).toContainText('Pause');

        await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        await expect(page.locator(`${fenetre} .legacy-grille button`)).toHaveCount(13);
        await expect(page.getByRole('button', { name: 'Monde verrouillé' })).toHaveCount(12);
        await page.getByRole('button', { name: /Riffbec/ }).click();
        await expect(page.getByRole('button', { name: 'Le concert' })).toBeDisabled();
        await page.locator(fenetre).getByRole('button', { name: 'Retour' }).click();
        await page.locator(fenetre).getByRole('button', { name: 'Menu', exact: true }).click();
        await expect(page.locator('#ui-announcer')).toContainText('Menu principal');
        await expect(page.locator('.legacy-coin')).toHaveCount(0);
        expect(erreurs).toEqual([]);
    });

    test('chaque personnage se lance avec sa consigne, puis la bataille finale', async ({
        page,
    }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        const mondes = [
            ['Boulonbat', 'La chaîne de montage', 'le sol ne blesse pas'],
            ['Escarbille', 'La coulée', 'relâche pour planer'],
            ['Hurlotte', 'Le blizzard', 'regarde la neige'],
            ['Grondin', 'La cale inondée', 'appuie pour plonger'],
            ['Orguêpe', 'La fugue', 'changer de direction'],
            ['Thérémite', 'L’orage en bocal', 'il suit ta main'],
            ['Accordillo', 'Le grand bond', 'rebondir haut'],
            ['Xylofaon', 'La gamme', 'une note plus haut'],
            ['Cornemouette', 'Le grand large', 'te gonfler'],
            ['Contrebasset', 'L’envers du décor', 'dans l’autre sens'],
            ['Métrognome', 'Tic', 'Il balance'],
        ];
        const cles =
            'riffbec boulonbat escarbille hurlotte grondin orguepe theremite accordillo xylofaon cornemouette contrebasset metrognome';
        const gagnes = cles
            .split(' ')
            .flatMap((m) => [1, 2, 3, 4, 5, 'boss'].map((k) => `${m}-${k}`));
        // Les présentations sont déjà vues, celle du Silence non.
        const films = cles.split(' ').map((m) => `arrivee-${m}`);
        await ouvrirAventure(page, { vue: true, gagnes, films });
        const choisir = async (monde, titre) => {
            await page.getByRole('button', { name: monde }).click();
            await page.locator(fenetre).getByRole('button', { name: titre }).click();
        };
        const revenir = async () => {
            await page.getByRole('button', { name: 'Pause' }).click();
            await page.getByRole('button', { name: 'Choisir une épreuve' }).click();
        };
        for (const [monde, titre, consigne] of mondes) {
            await choisir(monde, new RegExp(`^${titre}\\s· étoiles`));
            await expect(page.locator('#ui-announcer')).toContainText(consigne);
            await revenir();
        }
        await choisir('Le Silence', 'Le Silence');
        const annonce = page.locator('#ui-announcer');
        await expect(annonce).toContainText('Maestro est enfermé');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(annonce).toContainText('Les douze contre Le Silence');
        await expect(page.getByRole('button', { name: 'Passer' })).toBeHidden();
        await page.waitForTimeout(600);
        await page.keyboard.press('Space');
        await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
        expect(erreurs).toEqual([]);
    });

    test('les films vus se revoient et reviennent au choix', async ({ page }) => {
        const gagnes = ['riffbec-1', 'riffbec-2', 'riffbec-boss'];
        await ouvrirAventure(page, { vue: true, gagnes, passees: [], notes: {} });
        await page.getByRole('button', { name: 'Revoir les films' }).click();
        await expect(page.locator(`${fenetre} button`)).toHaveCount(5);
        await page.getByRole('button', { name: 'Après Larsen' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('Boulonbat est en panne');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator(fenetre)).toBeVisible();
    });

    test('étoiles, trophées, sauvegarde et rappel de Maestro après la fin', async ({ page }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        const mondes =
            'riffbec boulonbat escarbille hurlotte grondin orguepe theremite accordillo xylofaon cornemouette contrebasset metrognome';
        const gagnes = [
            ...mondes.split(' ').flatMap((m) => [1, 2, 3, 4, 5, 'boss'].map((k) => `${m}-${k}`)),
            'final',
        ];
        const etoiles = Object.fromEntries(gagnes.map((id) => [id, 3]));
        await ouvrirAventure(page, { vue: true, gagnes, etoiles });
        await expect(page.locator(fenetre)).toContainText('★ 146 étoiles sur 219');

        await page.getByRole('button', { name: 'Trophées' }).click();
        await expect(page.locator(`${fenetre} li`)).toHaveCount(14);
        await page.getByRole('button', { name: 'Retour' }).click();

        await page.getByRole('button', { name: 'Sauvegarde' }).click();
        await page.getByLabel('Code de sauvegarde').fill('nimporte quoi');
        await page.getByRole('button', { name: 'Charger ce code' }).click();
        await expect(page.getByRole('status').filter({ hasText: 'pas valable' })).toBeVisible();
        await page.locator(fenetre).getByRole('button', { name: 'Retour' }).click();

        await page.getByRole('button', { name: /^Maestro/ }).click();
        await page.locator(fenetre).getByRole('button', { name: 'Le rappel' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('réclame un rappel');
        await page.getByRole('button', { name: 'Passer' }).click();
        await expect(page.locator('#ui-announcer')).toContainText('battre des ailes');
        await page.getByRole('button', { name: 'Pause' }).click();
        await page
            .locator(fenetre)
            .getByRole('button', { name: /^MUSIQUE/ })
            .click();
        await expect(page.locator(fenetre)).toContainText('MUSIQUE · OFF');
        expect(erreurs).toEqual([]);
    });

    test('« Retour » recule d’une étape au lieu de quitter le jeu', async ({ page }) => {
        await ouvrirAventure(page, { vue: true, tuto: true, films: ['arrivee-riffbec'] });
        await page.getByRole('button', { name: /Riffbec/ }).click();
        await page.getByRole('button', { name: 'La répétition' }).click();
        await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
        const reculer = () => page.evaluate(() => history.back());
        await reculer();
        await expect(page.locator(fenetre)).toContainText('Pause');
        // Un double appui ne referme pas la pause qu'il vient d'ouvrir.
        await page.waitForTimeout(250);
        await reculer();
        await expect(page.locator(fenetre)).toHaveCount(0);
        await expect(page.locator('#game-container canvas')).toBeVisible();
    });

    test('le menu s’ouvre avec l’histoire', async ({ page }) => {
        const noms = () =>
            page.locator('button[id^="a11y-"]:visible').evaluateAll((b) => b.map(({ id }) => id));
        await waitForGameReady(page, { accueil: true });
        expect(await noms()).toEqual(['a11y-adventure', 'a11y-scores', 'a11y-options']);
        for (const touche of ['d', 'k', 'ArrowRight']) await page.keyboard.press(touche);
        expect(await noms()).toEqual(['a11y-adventure', 'a11y-scores', 'a11y-options']);

        await page.evaluate(() =>
            localStorage.setItem(
                'legacy-progression',
                JSON.stringify({ vue: true, gagnes: ['riffbec-boss'], passees: [], notes: {} })
            )
        );
        await waitForGameReady(page, { accueil: true });
        await page.locator('#a11y-endless').evaluate((bouton) => bouton.click());
        const sansFin = await noms();
        expect(sansFin).toContain('a11y-start');
        expect(sansFin).toContain('a11y-scores');
        expect(sansFin).not.toContain('a11y-daily');
        await page.keyboard.press('Escape');
        expect(await noms()).toContain('a11y-endless');
    });

    test('partie libre : choisir un personnage, jouer, retrouver son score', async ({ page }) => {
        const erreurs = [];
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        await page.addInitScript(() => {
            localStorage.setItem(
                'legacy-progression',
                JSON.stringify({ vue: true, tuto: true, gagnes: ['riffbec-boss', 'boulonbat-1'] })
            );
            localStorage.setItem('flappy-bird-high-score-normal-skin-perso-boulonbat', '7');
            localStorage.setItem(
                'flappy-bird-leaderboard-normal-skin-perso-boulonbat',
                JSON.stringify([{ score: 7, id: 'a' }])
            );
        });
        await waitForGameReady(page, { accueil: true });
        await page.locator('#a11y-endless').evaluate((bouton) => bouton.click());
        await page.locator('#a11y-persos').evaluate((bouton) => bouton.click());
        await expect(page.locator(`${fenetre} .persos-grille button:enabled`)).toHaveCount(2);
        await page
            .locator(fenetre)
            .getByRole('button', { name: /Boulonbat/ })
            .click();
        await page.locator(fenetre).getByRole('button', { name: 'Valider' }).click();
        await page.locator('#a11y-start').evaluate((bouton) => bouton.click());
        await expect(page.locator('#ui-announcer')).toContainText('Boulonbat');
        await page.keyboard.press('Space');
        await expect(page.locator(fenetre)).toContainText('Partie terminée', { timeout: 20_000 });
        await expect(page.locator(fenetre)).toContainText('record 7');
        await page.locator(fenetre).getByRole('button', { name: 'Scores' }).click();
        await expect(page.locator(`${fenetre} .scores-liste li`)).toHaveText(['7']);
        await page.locator(fenetre).getByRole('button', { name: 'Trophées' }).click();
        await expect(page.locator(`${fenetre} li`)).toHaveCount(14);
        await page.locator(fenetre).getByRole('button', { name: 'Fermer' }).click();
        await page.getByRole('button', { name: 'Changer de personnage' }).click();
        await expect(page.locator('#a11y-persos')).toBeVisible();
        expect(erreurs).toEqual([]);
    });
});
