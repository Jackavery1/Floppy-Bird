/** Copie le jeu dans l'application Android (`android/`), prêt pour `./gradlew assembleDebug`. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BUSTE, pixelsDeMaestro } from './maestroIcone.mjs';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ressources = path.join(racine, 'android/app/src/main');
const sortie = path.join(ressources, 'assets/www');
/** Utiles au site seulement. */
const INUTILES = ['captures', 'robots.txt', 'manifest.webmanifest', 'vendor/phaser.min.js.sri'];

const lancer = (...arguments_) =>
    execFileSync(process.execPath, arguments_, {
        cwd: racine,
        stdio: ['ignore', 'ignore', 'inherit'],
        env: { ...process.env, BOUTIQUE: 'android', BASE_PATH: './', VITE_ENABLE_TEST_SEAM: '' },
    });
lancer('scripts/copy-phaser.mjs');
lancer('node_modules/vite/bin/vite.js', 'build', '--outDir', sortie, '--emptyOutDir');
for (const nom of INUTILES) fs.rmSync(path.join(sortie, nom), { recursive: true, force: true });

const page = path.join(sortie, 'index.html');
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace(/\s*<link rel="manifest"[^>]*>/, ''));

const icone = path.join(ressources, 'res/drawable-nodpi/icone.png');
fs.mkdirSync(path.dirname(icone), { recursive: true });
fs.copyFileSync(path.join(racine, 'public/icons/icon-maskable-512.png'), icone);

// Silhouette pour les icônes teintées d'Android 13 : le système choisit la couleur.
const { largeur, hauteur, pixels } = pixelsDeMaestro(BUSTE);
const cote = Math.max(largeur, hauteur) * 1.9;
const carres = pixels.map(({ x, y }) => `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`);
const cadre = [(largeur - cote) / 2, (hauteur - cote) / 2, cote, cote].join(' ');
await sharp(
    Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="${cadre}">${carres.join('')}</svg>`
    )
)
    .png()
    .toFile(path.join(ressources, 'res/drawable-nodpi/icone_teintee.png'));
console.log('✓ Jeu copié dans android/app/src/main/assets/www');
