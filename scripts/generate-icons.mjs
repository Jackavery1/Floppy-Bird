import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { BUSTE, pixelsDeMaestro, TETE } from './maestroIcone.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'icons');

const SKY_BANDS = [
    { y: 0.0, h: 0.18, c: '#1a1a4e' },
    { y: 0.18, h: 0.18, c: '#1e3a6e' },
    { y: 0.36, h: 0.22, c: '#2d5a8e' },
    { y: 0.58, h: 0.22, c: '#4a82b8' },
    { y: 0.8, h: 0.12, c: '#6aafd8' },
    { y: 0.92, h: 0.08, c: '#87CEEB' },
];

/** Un dessin mis à l'échelle, centré, dont le bas touche `bas` (part de la hauteur). */
function maestroSvg(size, cadre, { hauteur, bas }) {
    const dessin = pixelsDeMaestro(cadre);
    const echelle = Math.min((size * hauteur) / dessin.hauteur, (size * 0.94) / dessin.largeur);
    const x = (size - dessin.largeur * echelle) / 2;
    const y = size * bas - dessin.hauteur * echelle;
    const rects = dessin.pixels
        .map(
            ({ x: px, y: py, c }) => `<rect x="${px}" y="${py}" width="1" height="1" fill="${c}"/>`
        )
        .join('\n    ');
    return `<g transform="translate(${x},${y}) scale(${echelle})" shape-rendering="crispEdges">
    ${rects}
  </g>`;
}

function sunSvg(size) {
    const r = Math.max(4, Math.round(size * 0.11));
    const cx = Math.round(size * 0.84);
    const cy = Math.round(size * 0.13);
    return [
        `<circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.45)}" fill="#FFD700" opacity="0.18"/>`,
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFD700"/>`,
    ].join('\n  ');
}

function starsSvg(size) {
    const positions = [
        [0.1, 0.07],
        [0.25, 0.03],
        [0.42, 0.1],
        [0.58, 0.05],
        [0.38, 0.19],
    ];
    return positions
        .map(([fx, fy]) => {
            const x = Math.round(fx * size);
            const y = Math.round(fy * size);
            const r = Math.max(1, Math.round(size * 0.012));
            return `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" opacity="0.7"/>`;
        })
        .join('\n  ');
}

function skyRectsSvg(size) {
    return SKY_BANDS.map((b) => {
        const y = Math.round(b.y * size);
        const h = Math.ceil(b.h * size) + 1;
        return `<rect x="0" y="${y}" width="${size}" height="${h}" fill="${b.c}"/>`;
    }).join('\n  ');
}

/** Icône d’app : ciel plein cadre, Maestro en buste (écran d’accueil / apple-touch). */
function appIconSvg(size, opts) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${skyRectsSvg(size)}
  ${starsSvg(size)}
  ${sunSvg(size)}
  ${maestroSvg(size, BUSTE, opts)}
</svg>`;
}

/** Favicon navigateur : fond uni, la tête seule. */
function faviconSvg(size) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#1a1a4e"/>
  ${maestroSvg(size, TETE, { hauteur: 0.8, bas: 0.88 })}
</svg>`;
}

async function writePngFromSvg(svg, name, size) {
    const buf = Buffer.from(svg);
    await sharp(buf, { density: 192 })
        .resize(size, size, { kernel: sharp.kernel.nearest })
        .png({ compressionLevel: 9 })
        .toFile(path.join(outDir, name));
}

fs.mkdirSync(outDir, { recursive: true });

/** Le buste sort par le bas du cadre. */
const PLEIN = { hauteur: 0.92, bas: 1.02 };
await writePngFromSvg(appIconSvg(512, PLEIN), 'icon-512.png', 512);
await writePngFromSvg(appIconSvg(192, PLEIN), 'icon-192.png', 192);
await writePngFromSvg(appIconSvg(180, PLEIN), 'icon-180.png', 180);
// Android rogne ces icônes : la tête et la baguette restent dans le cercle central (80 %).
const MASKABLE = { hauteur: 0.76, bas: 1.02 };
await writePngFromSvg(appIconSvg(512, MASKABLE), 'icon-maskable-512.png', 512);
await writePngFromSvg(appIconSvg(192, MASKABLE), 'icon-maskable-192.png', 192);
await writePngFromSvg(faviconSvg(48), 'favicon-48.png', 48);
await writePngFromSvg(faviconSvg(32), 'favicon-32.png', 32);
await writePngFromSvg(faviconSvg(16), 'favicon-16.png', 16);

const faviconSvgFile = faviconSvg(32).replace(
    'width="32" height="32"',
    'width="32" height="32" role="img" aria-label="Maestro Legacy"'
);
fs.writeFileSync(path.join(outDir, 'favicon.svg'), faviconSvgFile, 'utf8');

for (const f of [
    'favicon.svg',
    'favicon-16.png',
    'favicon-32.png',
    'favicon-48.png',
    'icon-180.png',
    'icon-192.png',
    'icon-512.png',
    'icon-maskable-192.png',
    'icon-maskable-512.png',
]) {
    const kb = (fs.statSync(path.join(outDir, f)).size / 1024).toFixed(1);
    console.log(`✓ ${f}: ${kb} Ko`);
}
