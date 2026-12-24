import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const targetDir = join(root, 'public', 'vendor');
// Édition sans le moteur physique Matter, que le jeu n'utilise pas : 110 Ko de moins à lire.
const source = join(root, 'node_modules', 'phaser', 'dist', 'phaser-arcade-physics.min.js');
const target = join(targetDir, 'phaser.min.js');
const sriPath = join(targetDir, 'phaser.min.js.sri');

mkdirSync(targetDir, { recursive: true });

/**
 * Phaser compare des valeurs interpolées par « == ». Sur certains téléphones, elles arrivent à
 * 1,9999 : des pixels parasites apparaissent au bord des boutons. On compare avec une marge.
 */
const COMPARAISONS = [
    ['if (outTintEffect == 1.0)', 'if (abs(outTintEffect - 1.0) < 0.5)'],
    ['if (outTintEffect == 2.0)', 'if (outTintEffect > 1.5)'],
];
let code = readFileSync(source, 'utf8');
for (const [exacte, tolerante] of COMPARAISONS) {
    if (!code.includes(exacte)) throw new Error(`Phaser a changé : « ${exacte} » introuvable`);
    code = code.replaceAll(exacte, tolerante);
}
writeFileSync(target, code);

const hash = createHash('sha384').update(readFileSync(target)).digest('base64');
writeFileSync(sriPath, `sha384-${hash}\n`);

const fontDir = join(root, 'public', 'fonts');
mkdirSync(fontDir, { recursive: true });

// offline.html : latin uniquement (subset jeu = latin ; accents FR + œ inclus).
copyFileSync(
    join(
        root,
        'node_modules',
        '@fontsource',
        'press-start-2p',
        'files',
        'press-start-2p-latin-400-normal.woff2'
    ),
    join(fontDir, 'press-start-2p-latin-400-normal.woff2')
);
