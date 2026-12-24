import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/achievements.js';
import { creerPartie } from '../src/legacy/logique.js';
import { NIVEAUX } from '../src/legacy/niveaux.js';
import { COEURS, commencer, DATES, duree, preparer, terminerDate } from '../src/legacy/tournee.js';

const gagner = (tournee, coeurs) => terminerDate(tournee, { fini: 'gagne', coeurs, temps: 600 });

describe('tournée des boss', () => {
    it('passe par les treize boss et finit sur le Silence', () => {
        expect(DATES).toHaveLength(13);
        expect(NIVEAUX[DATES.at(-1)].relais).toBe(true);
    });

    it('garde les cœurs d’un boss à l’autre, un de plus par victoire', () => {
        const tournee = commencer();
        expect(gagner(tournee, 2)).toBeNull();
        const partie = creerPartie(NIVEAUX[DATES[1]], 'hard');
        preparer(tournee, partie);
        expect([partie.coeurs, partie.coeursMax]).toEqual([3, COEURS]);
        gagner(tournee, COEURS);
        expect(tournee.coeurs).toBe(COEURS);
    });

    it('s’arrête à la première défaite ou après le dernier boss', () => {
        const courte = commencer();
        gagner(courte, 1);
        expect(terminerDate(courte, { fini: 'perdu', coeurs: 0, temps: 300 })).toEqual({
            boss: 1,
            pas: 900,
        });
        const longue = commencer();
        const resultats = DATES.map(() => gagner(longue, COEURS));
        expect(resultats.at(-1)).toEqual({ boss: 13, pas: 7800 });
        expect(duree(7800)).toBe('2:10');
    });
});

describe('trophées de l’aventure', () => {
    const trophees = ACHIEVEMENTS.filter(({ timing }) => timing === 'adventure');
    const gagnes = (adventure) =>
        trophees.filter(({ check }) => check({ adventure })).map(({ id }) => id);

    it('se gagnent dans l’aventure, jamais en mode sans fin', () => {
        expect(gagnes(undefined)).toEqual([]);
        expect(gagnes({ gagnes: ['riffbec-boss'], notes: 499, tournee: 12 })).toEqual([
            'legacy_larsen',
        ]);
        expect(gagnes({ gagnes: ['final'], notes: 500, tournee: 13 })).toHaveLength(3);
    });

    it('il y a assez de notes pour « Oreille absolue »', () => {
        const total = NIVEAUX.reduce((n, niveau) => n + creerPartie(niveau).notes.length, 0);
        expect(total).toBeGreaterThan(600);
    });
});
