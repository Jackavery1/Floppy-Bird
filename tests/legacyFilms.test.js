import { describe, expect, it } from 'vitest';
import { filmsAvant, filmsVus } from '../src/legacy/entrees.js';
import { NIVEAUX } from '../src/legacy/niveaux.js';

const niveau = (cherche) => NIVEAUX.find(({ id }) => id === cherche);

describe('films avant une épreuve', () => {
    it('le personnage se présente une seule fois, en entrant dans son monde', () => {
        expect(filmsAvant(niveau('grondin-1'), { films: [] })).toEqual(['arrivee-grondin']);
        expect(filmsAvant(niveau('grondin-1'), { films: ['arrivee-grondin'] })).toEqual([]);
        expect(filmsAvant(niveau('grondin-2'), { films: [] })).toEqual([]);
    });

    it('le boss débarque une fois, puis l’affiche du duel revient à chaque combat', () => {
        const boss = niveau('grondin-boss');
        expect(filmsAvant(boss, { films: [] })).toEqual(['defi-grondin-boss', 'duel-grondin-boss']);
        expect(filmsAvant(boss, { films: ['defi-grondin-boss'] })).toEqual(['duel-grondin-boss']);
        expect(filmsAvant(niveau('final'), { films: [] })).toEqual(['defi-final', 'duel-final']);
    });

    it('la liste à revoir suit l’histoire et ne dévoile rien', () => {
        const vus = (films, gagnes) => filmsVus(NIVEAUX, { films, gagnes }).map(([film]) => film);
        expect(vus([], [])).toEqual([]);
        expect(vus(['arrivee-riffbec', 'defi-riffbec-boss'], ['riffbec-1'])).toEqual([
            'arrivee-riffbec',
            'defi-riffbec-boss',
        ]);
        const tout = NIVEAUX.map(({ id }) => id);
        expect(vus([], tout)).toHaveLength(12 * 3 + 2);
    });
});
