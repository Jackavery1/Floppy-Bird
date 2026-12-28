/** Bannière Google Play, couverture itch.io et textes de la bande-annonce, avec la police du jeu. */
import fs from 'node:fs';
import path from 'node:path';
import { racine } from './studio.mjs';

const police = fs
    .readFileSync(path.join(racine, 'public/fonts/press-start-2p-latin-400-normal.woff2'))
    .toString('base64');

const STYLE = `
@font-face { font-family: P; src: url(data:font/woff2;base64,${police}); }
* { margin: 0; box-sizing: border-box; }
body { font-family: P; position: relative; overflow: hidden; color: #f4eefc; }
.ciel { background: linear-gradient(#0c0614 0 22%, #1a0d26 22% 44%, #2b1436 44% 66%, #5a2a50 66%); }
h1 { font-weight: 400; color: #ffd54f; line-height: 1.35; }
img { position: absolute; image-rendering: pixelated; }`;

/** Les douze volent vers le Silence. `places` : [x, y, taille d'un pixel]. */
function troupe(personnages, places) {
    return personnages
        .filter(({ nom }) => !['regard', 'silence', 'maestro'].includes(nom))
        .map(({ image, largeur }, i) => {
            const [x, y, z] = places[i];
            return `<img src="${image}" style="left:${x}px;top:${y}px;width:${largeur * z}px">`;
        })
        .join('');
}

/** Maestro au premier plan : c'est lui qui donne son nom au jeu. */
function chef(personnages, x, y, z) {
    const { image, largeur } = personnages.find(({ nom }) => nom === 'maestro');
    return `<img src="${image}" style="left:${x}px;top:${y}px;width:${largeur * z}px">`;
}

/** La masse noire, cernée de violet pour se détacher du ciel, et son regard. */
function silence(personnages, x, y, z) {
    const [masse, regard] = ['silence', 'regard'].map((cherche) =>
        personnages.find(({ nom }) => nom === cherche)
    );
    const cerne = [`${z}px 0`, `-${z}px 0`, `0 ${z}px`, `0 -${z}px`]
        .map((cote) => `drop-shadow(${cote} #6a5cff)`)
        .join(' ');
    const milieu = x + ((masse.largeur - regard.largeur) * z) / 2;
    return `<img src="${masse.image}" style="left:${x}px;top:${y}px;width:${masse.largeur * z}px;filter:${cerne}">
        <img src="${regard.image}" style="left:${milieu}px;top:${y + 62 * z}px;width:${regard.largeur * z}px">`;
}

const titre = (style) =>
    `<h1 style="position:absolute;text-shadow:5px 5px 0 #c4361b;${style}"><span style="color:#fff;font-size:.62em">MAESTRO</span><br>LEGACY</h1>`;

const banniere = (p) =>
    titre('left:56px;top:56px;font-size:58px') +
    silence(p, 655, 40, 2.1) +
    troupe(p, [
        [300, 262, 4],
        [170, 280, 4],
        [290, 366, 4],
        [150, 380, 4],
        [30, 300, 4],
        [30, 404, 4],
        [250, 444, 3],
        [630, 424, 3],
        [740, 440, 3],
        [370, 448, 2],
        [850, 430, 3],
        [945, 440, 3],
    ]) +
    chef(p, 425, 150, 11);

const couverture = (p) =>
    titre('left:0;right:0;top:44px;text-align:center;font-size:52px') +
    silence(p, 370, 210, 1.4) +
    troupe(p, [
        [130, 226, 3],
        [30, 240, 3],
        [120, 300, 3],
        [20, 316, 3],
        [110, 372, 3],
        [20, 396, 3],
        [100, 440, 3],
        [400, 446, 2],
        [470, 446, 2],
        [540, 446, 2],
        [30, 460, 2],
        [580, 400, 2],
    ]) +
    chef(p, 205, 206, 9);

async function photographier(navigateur, { largeur, hauteur, corps, classe = 'ciel' }) {
    const page = await navigateur.newPage({ viewport: { width: largeur, height: hauteur } });
    await page.setContent(`<style>${STYLE}</style><body class="${classe}">${corps}`);
    await page.evaluate(() => document.fonts.load('16px P'));
    const image = await page.screenshot({ omitBackground: classe !== 'ciel' });
    await page.close();
    return image;
}

export const creerBanniere = (navigateur, personnages) =>
    photographier(navigateur, { largeur: 1024, hauteur: 500, corps: banniere(personnages) });

export const creerCouverture = (navigateur, personnages) =>
    photographier(navigateur, { largeur: 630, hauteur: 500, corps: couverture(personnages) });

/** Image montrée quand on partage le lien du site. */
export const creerPartage = (navigateur, personnages) =>
    photographier(navigateur, {
        largeur: 1200,
        hauteur: 630,
        corps: `<div style="position:absolute;inset:0;zoom:1.172;top:22px">${banniere(personnages)}</div>`,
    });

/** Texte transparent, à gauche de l'écran de jeu dans la bande-annonce. */
export const creerCarton = (navigateur, texte) =>
    photographier(navigateur, {
        largeur: 1100,
        hauteur: 1080,
        classe: 'carton',
        corps: `<p style="position:absolute;inset:0;display:grid;align-content:center;padding:0 90px;
            font-size:54px;line-height:1.6;text-shadow:5px 5px 0 #14091f">${texte}</p>`,
    });

export const creerFin = (navigateur, personnages, texte) =>
    photographier(navigateur, {
        largeur: 1920,
        hauteur: 1080,
        corps: `<div style="position:absolute;inset:0;transform:scale(1.875);transform-origin:0 0">
            ${banniere(personnages)}</div>
            <p style="position:absolute;right:70px;bottom:50px;font-size:30px;
            text-shadow:4px 4px 0 #14091f">${texte}</p>`,
    });
