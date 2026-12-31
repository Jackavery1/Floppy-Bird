/**
 * Images de la fiche store, prises dans le vrai jeu : `npm run build && npm run store:visuels`.
 * `CHROME_PATH` choisit un autre navigateur que celui de Playwright.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { creerBanniere, creerCouverture, creerPartage } from './store/affiches.mjs';
import { ouvrirStudio, racine } from './store/studio.mjs';

const LANGUES = ['fr-FR', 'en-US'];
/** 9:16, le format conseillé par Google Play. */
const CAPTURE = { width: 1080, height: 1920 };
/** Nom de l'image, épreuve, instant et fin de la partie jouée (en pas de 1/60 s). */
const SCENES = [
    ['2-riffbec', 'riffbec-1', 350],
    ['3-xylofaon', 'xylofaon-1', 350],
    ['4-fusion', 'escarbille-boss', 172, 260],
    ['6-abysses', 'grondin-boss', 176, 260],
    ['7-corne-de-brume', 'cornemouette-boss', 196, 260],
    ['8-silence', 'final', 1060, 1160],
];
/** Une tablette couchée, en 16:9 : Google Play demande au moins quatre images. */
const TABLETTE = { width: 1280, height: 720 };
const CAPTURE_TABLETTE = { width: 1920, height: 1080 };
const SCENES_TABLETTE = [
    ['1-riffbec', 'riffbec-1', 350],
    ['2-xylofaon', 'xylofaon-1', 350],
    ['3-fusion', 'escarbille-boss', 172, 260],
    ['4-abysses', 'grondin-boss', 176, 260],
    ['5-corne-de-brume', 'cornemouette-boss', 196, 260],
];
/** `npm run store:visuels -- tablette` refait seulement ces images-là. */
const SEULEMENT_TABLETTE = process.argv.includes('tablette');
const DUEL = { film: 'duel-hurlotte-boss', pas: 100 };
const PRESENTATION = { scene: 4, pas: 300 };

/** PNG 24 bits, sans transparence, comme Google Play le demande. */
const enregistrer = (image, fichier, taille) => {
    const chemin = path.join(racine, 'store', fichier);
    fs.mkdirSync(path.dirname(chemin), { recursive: true });
    return sharp(image)
        .resize({ ...taille, kernel: 'lanczos3' })
        .removeAlpha()
        .png({ compressionLevel: 9 })
        .toFile(chemin);
};

const studio = await ouvrirStudio();
try {
    for (const langue of LANGUES) {
        const tablette = await studio.telephone(langue, 1.5, TABLETTE);
        await tablette.aventure();
        for (const [nom, id, pas, fin = pas] of SCENES_TABLETTE) {
            await tablette.epreuve(id, fin);
            const image = await tablette.photo(pas);
            await enregistrer(
                image,
                `google-play/${langue}/captures-tablette/${nom}.png`,
                CAPTURE_TABLETTE
            );
        }
        await tablette.page.context().close();
        if (SEULEMENT_TABLETTE) continue;
        const tournage = await studio.telephone(langue, 3);
        await tournage.aventure();
        const garder = async (nom, pas) => {
            const image = Buffer.from(await tournage.image(pas), 'base64');
            await enregistrer(image, `google-play/${langue}/captures/${nom}.png`, CAPTURE);
        };
        await tournage.film(PRESENTATION.scene);
        await garder('1-eleves', PRESENTATION.pas);
        await tournage.film(0, DUEL.film);
        await garder('5-duel', DUEL.pas);
        for (const [nom, id, pas, fin = pas] of SCENES) {
            await tournage.epreuve(id, fin);
            await garder(nom, pas);
        }
        if (langue === LANGUES[0]) {
            const personnages = await tournage.personnages();
            const { navigateur } = studio;
            await enregistrer(
                await creerBanniere(navigateur, personnages),
                'google-play/banniere.png'
            );
            await enregistrer(
                await creerCouverture(navigateur, personnages),
                'itch/couverture.png'
            );
            await enregistrer(
                await creerPartage(navigateur, personnages),
                '../public/captures/partage.png'
            );
        }
    }
} finally {
    await studio.fermer();
}
console.log('✓ store/google-play et store/itch : images à jour');
