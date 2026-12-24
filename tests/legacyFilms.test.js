import { describe, expect, it } from 'vitest';
import { CINEMATIQUES } from '../src/legacy/cinematiques.js';
import { filmsAvant, filmsVus } from '../src/legacy/entrees.js';
import { EPREUVES, MONDES, NIVEAUX } from '../src/legacy/niveaux.js';
import { SOUND } from '../src/config.js';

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
        const films = filmsVus(EPREUVES, { films: [], gagnes: [...tout, 'maestro-1'] });
        expect(films.slice(-2).map(([film]) => film)).toEqual(['arrivee-maestro', 'maestro-1']);
    });
});

it('chaque film a ses plans, et des sons qui existent', () => {
    const attendus = EPREUVES.flatMap((n) => filmsAvant(n, { films: [] }));
    for (const film of attendus) expect(CINEMATIQUES[film], film).toBeDefined();
    for (const [film, plans] of Object.entries(CINEMATIQUES)) {
        for (const { duree, legende, creer, sons = [] } of plans) {
            expect(duree, film).toBeGreaterThan(2000);
            expect(legende, film).toBeTruthy();
            expect(creer, film).toBeTypeOf('function');
            for (const [part, son] of sons) {
                expect(part, film).toBeGreaterThanOrEqual(0);
                expect(part, film).toBeLessThan(1);
                if (Array.isArray(son)) expect(MONDES[son[0]], film).toBeDefined();
                else if (typeof son !== 'function') expect(Object.values(SOUND)).toContain(son);
            }
        }
    }
});
