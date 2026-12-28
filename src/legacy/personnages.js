/** Dessine les personnages. Le menu s'en sert aussi, sans charger le reste de l'aventure. */
import { AILES, PALETTE_AILES } from './dessinRiffbec.js';
import { DESSINS } from './dessins.js';
import { creer, lettres } from './pinceaux.js';

/** Le dessin de chacun en vol. Maestro a deux dessins : debout, et en vol. */
export const cleDe = (perso) => `lg-${perso === 'maestro' ? 'maestro-vol' : perso}`;

/** @param {any} scene */
export function creerPersonnages(scene) {
    for (const [nom, { lignes, palette }] of Object.entries(DESSINS)) {
        const largeur = Math.max(...lignes.map((ligne) => ligne.length));
        creer(scene, `lg-${nom}`, largeur, lignes.length, (c) => lettres(c, lignes, palette));
    }
    const { lignes, palette } = DESSINS.riffbec;
    for (const [nom, aile] of Object.entries(AILES)) {
        creer(scene, `lg-riffbec-${nom}`, 28, lignes.length, (c) => {
            lettres(c, lignes, palette);
            lettres(c, aile.lignes, PALETTE_AILES, aile.x, aile.y);
        });
    }
}
