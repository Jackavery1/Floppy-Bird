/** Fabrique `store/paquets/maestro-legacy-itch.zip`, prêt à déposer sur itch.io. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creerZip } from './zip.mjs';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sortie = path.join(racine, 'dist-itch');
const MO = 1024 * 1024;
/** https://itch.io/docs/creators/html5 */
const LIMITES = { fichiers: 1000, chemin: 240, fichier: 200 * MO, total: 500 * MO };
/** Utiles au site seulement. */
const INUTILES = ['captures', 'robots.txt', 'manifest.webmanifest'];

const lancer = (...arguments_) =>
    execFileSync(process.execPath, arguments_, {
        cwd: racine,
        stdio: ['ignore', 'ignore', 'inherit'],
        env: { ...process.env, BOUTIQUE: 'itch', BASE_PATH: './', VITE_ENABLE_TEST_SEAM: '' },
    });
lancer('scripts/copy-phaser.mjs');
lancer('node_modules/vite/bin/vite.js', 'build', '--outDir', 'dist-itch', '--emptyOutDir');
for (const nom of INUTILES) fs.rmSync(path.join(sortie, nom), { recursive: true, force: true });

const page = path.join(sortie, 'index.html');
const html = fs.readFileSync(page, 'utf8').replace(/\s*<link rel="manifest"[^>]*>/, '');
fs.writeFileSync(page, html);

const fichiers = fs
    .readdirSync(sortie, { recursive: true, withFileTypes: true })
    .filter((entree) => entree.isFile())
    .map((entree) => path.join(entree.parentPath ?? entree.path, entree.name))
    .map((chemin) => ({
        nom: path.relative(sortie, chemin).replaceAll(path.sep, '/'),
        contenu: fs.readFileSync(chemin),
    }))
    .sort((a, b) => (a.nom < b.nom ? -1 : 1));

const total = fichiers.reduce((somme, { contenu }) => somme + contenu.length, 0);
const problemes = [
    fichiers.length > LIMITES.fichiers && `${fichiers.length} fichiers`,
    total > LIMITES.total && `${total} octets au total`,
    ...fichiers.map(({ nom }) => nom.length > LIMITES.chemin && `chemin trop long : ${nom}`),
    ...fichiers.map(
        ({ nom, contenu }) => contenu.length > LIMITES.fichier && `trop lourd : ${nom}`
    ),
    // Une adresse qui commence par « / » sort du dossier du jeu.
    /(?:src|href)="\/(?!\/)/.test(html) && 'adresse absolue dans index.html',
    !fichiers.some(({ nom }) => nom === 'index.html') && 'index.html absent',
    fichiers.some(({ nom }) => /(^|\/)(sw|registerSW|workbox-[^/]*)\.js$/.test(nom)) &&
        'service worker présent',
].filter(Boolean);
if (problemes.length > 0) {
    console.error(`✗ Paquet refusé :\n- ${problemes.join('\n- ')}`);
    process.exit(1);
}

const archive = path.join(racine, 'store/paquets/maestro-legacy-itch.zip');
fs.mkdirSync(path.dirname(archive), { recursive: true });
fs.writeFileSync(archive, creerZip(fichiers));
const mo = (octets) => (octets / MO).toFixed(1).replace('.', ',');
console.log(
    `✓ store/paquets/maestro-legacy-itch.zip : ${fichiers.length} fichiers, ${mo(fs.statSync(archive).size)} Mo`
);
