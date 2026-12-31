/**
 * Essaie l'application sur un téléphone branché ou un émulateur :
 * `node scripts/essai-android.mjs <fichier.apk>`. Captures et journal dans `essai-android/`.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { _android } from '@playwright/test';
import sharp from 'sharp';

const PAQUET = 'io.github.jackavery1.maestrolegacy.essai';
const ECRAN = `${PAQUET}/io.github.jackavery1.maestrolegacy.JeuActivity`;
const SORTIE = 'essai-android';
fs.mkdirSync(SORTIE, { recursive: true });

const adb = (...arguments_) => execFileSync('adb', arguments_, { maxBuffer: 64 * 1024 * 1024 });
const attendre = (ms) => new Promise((suite) => setTimeout(suite, ms));
const photo = (nom) => fs.writeFileSync(`${SORTIE}/${nom}.png`, adb('exec-out', 'screencap', '-p'));
const auPremierPlan = () =>
    /ResumedActivity.*maestrolegacy/.test(
        adb('shell', 'dumpsys', 'activity', 'activities').toString()
    );

async function ouvrir(telephone) {
    adb('shell', 'am', 'start', '-W', '-n', ECRAN);
    const vue = await telephone.webView({ pkg: PAQUET }, { timeout: 60_000 });
    const page = await vue.page();
    await page.waitForSelector('html.game-ready', { state: 'attached', timeout: 60_000 });
    return page;
}
const ACCUEIL = 'com.google.android.apps.nexuslauncher';
const retour = async () => {
    // Bloqué, l'accueil du téléphone virtuel affiche un message qui avalerait la touche Retour.
    if (/Not Responding/.test(adb('shell', 'dumpsys', 'window', 'windows').toString())) {
        console.log('Accueil du téléphone bloqué : on le relance');
        adb('shell', 'am', 'force-stop', ACCUEIL);
        adb('shell', 'input', 'keyevent', 'KEYCODE_HOME');
        await attendre(5000);
        adb('shell', 'am', 'start', '-W', '-n', ECRAN);
        await attendre(2000);
    }
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK');
    await attendre(1200);
};

adb('install', '-r', process.argv[2]);
// Sinon Android couvre le jeu d'une explication du plein écran.
adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
// L'accueil du téléphone virtuel se bloque parfois : son message couvrirait le jeu.
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1');
adb('logcat', '-c');
const brancher = async () => {
    const [branche] = await _android.devices();
    assert(branche, 'aucun téléphone');
    return branche;
};
let telephone = await brancher();
try {
    let page = await ouvrir(telephone);
    await attendre(2000);
    photo('1-accueil');
    assert.equal(await page.evaluate(() => typeof window.maestroRetour), 'function');
    assert.equal(
        await page.evaluate(() => fetch('https://example.com').then(String, () => 'refusé')),
        'refusé'
    );

    // Première partie : le film d'ouverture, puis Retour, qui ramène au menu.
    await page.evaluate(() => document.getElementById('a11y-adventure').click());
    await attendre(4000);
    photo('2-film');
    const images = await page.evaluate(
        () =>
            new Promise((suite) => {
                let nombre = 0;
                const debut = performance.now();
                const compter = () => {
                    nombre += 1;
                    if (performance.now() - debut > 3000) suite(Math.round(nombre / 3));
                    else requestAnimationFrame(compter);
                };
                compter();
            })
    );
    console.log(`Images par seconde (téléphone virtuel, sans carte graphique) : ${images}`);
    await retour();
    assert(auPremierPlan(), 'Retour pendant un film ne doit pas quitter');
    photo('3-apres-retour');

    // La progression survit à la fermeture.
    const cles = await page.evaluate(() => {
        localStorage.setItem('essai-android', 'oui');
        return Object.keys(localStorage).length;
    });
    await attendre(1500);
    adb('shell', 'am', 'force-stop', PAQUET);
    // La page fermée resterait dans la liste : on repart d'une connexion neuve.
    await telephone.close();
    await attendre(1500);
    telephone = await brancher();
    page = await ouvrir(telephone);
    assert.equal(await page.evaluate(() => localStorage.getItem('essai-android')), 'oui');
    console.log(`Progression conservée (${cles} réglages)`);

    // Les crédits, puis Retour : on revient au jeu.
    await page.evaluate(() => (location.href = './credits.html'));
    await attendre(1500);
    photo('4-credits');
    await retour();
    await page.waitForSelector('html.game-ready', { state: 'attached', timeout: 60_000 });
    await attendre(1500);
    assert(auPremierPlan(), 'Retour depuis les crédits ne doit pas quitter');
    photo('5-retour-credits');

    // Téléphone couché, puis redressé.
    adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0');
    adb('shell', 'settings', 'put', 'system', 'user_rotation', '1');
    await attendre(3000);
    photo('6-couche');
    adb('shell', 'settings', 'put', 'system', 'user_rotation', '0');
    await attendre(2000);

    // À l'accueil, Retour quitte.
    await retour();
    // L'accueil du téléphone met parfois quelques secondes à s'afficher.
    for (let i = 0; i < 20 && auPremierPlan(); i++) await attendre(1000);
    assert(!auPremierPlan(), "Retour à l'accueil doit quitter");
    console.log("✓ L'application marche sur Android");
} catch (erreur) {
    photo('echec');
    throw erreur;
} finally {
    fs.writeFileSync(`${SORTIE}/journal.txt`, adb('logcat', '-d'));
    await telephone.close();
    // Les captures en petit dans le journal du test : on les voit sans rien télécharger.
    console.log('::group::Captures (JPEG en base64)');
    for (const nom of fs.readdirSync(SORTIE).filter((fichier) => fichier.endsWith('.png'))) {
        const petite = await sharp(`${SORTIE}/${nom}`)
            .resize({ height: 800 })
            .jpeg({ quality: 60 });
        console.log(`CAPTURE ${nom} ${(await petite.toBuffer()).toString('base64')}`);
    }
    console.log('::endgroup::');
}
const journal = fs.readFileSync(`${SORTIE}/journal.txt`, 'utf8');
const erreurs = journal
    .split('\n')
    .filter((ligne) => /chromium.*CONSOLE.*(Error|Refused)|FATAL EXCEPTION/.test(ligne))
    .filter((ligne) => !ligne.includes('example.com'));
assert.deepEqual(erreurs, [], 'erreurs dans le journal');
