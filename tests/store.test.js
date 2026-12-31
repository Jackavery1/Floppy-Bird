import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import zlib from 'node:zlib';
import { crc32, creerZip } from '../scripts/zip.mjs';

const PLAY = 'store/google-play';
/** Longueurs maximales sur Google Play. */
const TEXTES = {
    titre: 30,
    'description-courte': 80,
    'description-longue': 4000,
    'notes-de-version': 500,
};

function png(fichier) {
    const octets = readFileSync(fichier);
    expect(octets.toString('latin1', 1, 4)).toBe('PNG');
    // Type de couleur 6 : avec transparence, refusé par Google Play.
    return [octets.readUInt32BE(16), octets.readUInt32BE(20), octets[25] === 6];
}

describe('fiche store', () => {
    it.each(['fr-FR', 'en-US'])('textes et captures aux bonnes tailles : %s', (langue) => {
        for (const [nom, limite] of Object.entries(TEXTES)) {
            const texte = readFileSync(`${PLAY}/${langue}/${nom}.txt`, 'utf8').trim();
            expect(texte.length, nom).toBeGreaterThan(0);
            expect(texte.length, nom).toBeLessThanOrEqual(limite);
        }
        const captures = readdirSync(`${PLAY}/${langue}/captures`);
        expect(captures).toHaveLength(8);
        for (const nom of captures) {
            const fichier = `${PLAY}/${langue}/captures/${nom}`;
            expect(png(fichier), nom).toEqual([1080, 1920, false]);
            expect(statSync(fichier).size).toBeLessThan(8 * 1024 * 1024);
        }
        const tablette = readdirSync(`${PLAY}/${langue}/captures-tablette`);
        expect(tablette.length).toBeGreaterThanOrEqual(4);
        for (const nom of tablette)
            expect(png(`${PLAY}/${langue}/captures-tablette/${nom}`)).toEqual([1920, 1080, false]);
    });

    it('bannière, couverture et icône', () => {
        expect(png(`${PLAY}/banniere.png`)).toEqual([1024, 500, false]);
        expect(png('store/itch/couverture.png')).toEqual([630, 500, false]);
        expect(png('public/icons/icon-512.png').slice(0, 2)).toEqual([512, 512]);
        expect(statSync('public/icons/icon-512.png').size).toBeLessThan(1024 * 1024);
    });

    it('le ZIP rend les fichiers à l’identique', () => {
        expect(crc32(Buffer.from('123456789'))).toBe(0xcbf43926);
        const contenu = Buffer.from('Décibec '.repeat(50));
        const zip = creerZip([{ nom: 'é/index.html', contenu }]);
        const nom = zip.readUInt16LE(26);
        const donnees = zip.subarray(30 + nom, 30 + nom + zip.readUInt32LE(18));
        expect(zip.toString('utf8', 30, 30 + nom)).toBe('é/index.html');
        expect(zlib.inflateRawSync(donnees)).toEqual(contenu);
        expect(zip.readUInt32LE(zip.length - 22)).toBe(0x06054b50);
    });
});
