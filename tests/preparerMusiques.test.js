import { describe, expect, it } from 'vitest';
import { CADENCE, decrire, trouverBoucle, trouverTempo } from '../scripts/analyser-musique.mjs';
import { loopSeconds, PISTES } from '../scripts/preparer-musiques.mjs';
import { musiqueDuMonde } from '../src/audioMusic.js';
import { MONDES } from '../src/legacy/niveaux.js';

/** Un faux morceau : une phrase de quatre mesures, grosse caisse et basse, répétée. */
function morceau(bpm, secondes) {
    const son = new Float32Array(Math.round(secondes * CADENCE));
    const temps = (60 / bpm) * CADENCE;
    const notes = [110, 110, 165, 147, 110, 220, 165, 196, 110, 110, 262, 247, 131, 147, 165, 98];
    for (let n = 0; n * temps < son.length; n++) {
        const debut = Math.round(n * temps);
        const fin = Math.min(son.length, Math.round((n + 1) * temps));
        for (let i = debut; i < fin; i++) {
            const t = (i - debut) / CADENCE;
            const corps = Math.sin(2 * Math.PI * notes[n % 16] * t) * Math.exp(-3 * t);
            const coup = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-25 * t);
            son[i] = 0.4 * corps + 0.6 * coup * (n % 4 === 0 ? 1 : 0.6);
        }
    }
    return son;
}

describe('préparation des musiques', () => {
    it('trouve le tempo d’un morceau', () => {
        for (const bpm of [100, 132, 160]) {
            // Le double ou la moitié conviennent aussi : la boucle tombe au même endroit.
            const rapport = Math.log2(trouverTempo(decrire(morceau(bpm, 60)).attaques) / bpm);
            expect(Math.abs(rapport - Math.round(rapport))).toBeLessThan(0.01);
        }
    });

    it('la boucle tombe sur la phrase musicale, à un centième près', () => {
        const { bpm, mesures, debut, duree } = trouverBoucle(morceau(120, 120));
        expect(bpm).toBeCloseTo(120, 0);
        expect(mesures % 4).toBe(0);
        expect(debut).toBeLessThan(46);
        const phrases = duree / 8;
        expect(Math.abs(phrases - Math.round(phrases)) * 8).toBeLessThan(0.03);
    });

    it('refuse un morceau trop court', () => {
        expect(() => trouverBoucle(morceau(120, 20))).toThrow(/trop court/);
    });

    it('un réglage à la main garde le dernier mot', () => {
        expect(loopSeconds({ bpm: 120, mesures: 16 })).toBe(32);
        expect(loopSeconds({ duree: 41.5 })).toBe(41.5);
    });

    it('chaque monde du jeu a son nom de fichier', () => {
        for (const monde of Object.keys(MONDES)) expect(PISTES).toContain(`monde-${monde}`);
        expect(musiqueDuMonde('riffbec', 'jeu')).toBe('jeu');
    });
});
