import { describe, expect, it } from 'vitest';
import {
    compter,
    dessinEtoiles,
    etoilesDe,
    gagner,
    objectifs,
    POUR_LE_RAPPEL,
    rappelOuvert,
    TOTAL,
    totalEtoiles,
} from '../src/legacy/etoiles.js';
import { avancer, creerPartie } from '../src/legacy/logique.js';
import { EPREUVES, NIVEAUX } from '../src/legacy/niveaux.js';

const progression = (plus = {}) => ({ gagnes: [], notes: {}, etoiles: {}, ...plus });
const [parcours] = NIVEAUX;
const boss = NIVEAUX.find(({ type }) => type === 'boss');

describe('trois étoiles par épreuve', () => {
    it('un parcours : le finir, sans un choc, avec presque toutes les notes', () => {
        const partie = creerPartie(parcours);
        expect(dessinEtoiles(gagner({ ...partie, chocs: 1 }))).toBe('★☆☆');
        expect(dessinEtoiles(gagner(partie))).toBe('★★☆');
        const voulues = Number(objectifs(parcours)[2].match(/\d+/)[0]);
        expect(voulues).toBeLessThan(partie.notes.length);
        expect(compter(gagner({ ...partie, notesPrises: voulues }))).toBe(3);
        expect(compter(gagner({ ...partie, notesPrises: voulues - 1 }))).toBe(2);
    });

    it('un boss : la troisième demande le mode difficile, sans les cœurs infinis', () => {
        const partie = creerPartie(boss, 'hard');
        expect(compter(gagner(partie))).toBe(3);
        expect(compter(gagner(partie, true))).toBe(2);
        expect(compter(gagner(creerPartie(boss)))).toBe(2);
    });

    it('compte les chocs, même quand un cœur revient', () => {
        const partie = creerPartie(parcours);
        while (!partie.chocs) avancer(partie);
        partie.coeurs = partie.coeursMax;
        expect(gagner(partie) & 2).toBe(0);
    });

    it('reconnaît les anciennes sauvegardes, qui ne gardaient que les notes', () => {
        const ancienne = progression({ gagnes: [parcours.id], notes: { [parcours.id]: 33 } });
        expect(dessinEtoiles(etoilesDe(ancienne, parcours))).toBe('★☆★');
        expect(etoilesDe(progression({ etoiles: { [parcours.id]: 7 } }), parcours)).toBe(0);
        expect(totalEtoiles(ancienne)).toBe(2);
    });

    it('ouvre le rappel après la fin, avec assez d’étoiles', () => {
        const gagnes = NIVEAUX.map(({ id }) => id);
        const avec = (n, plus = gagnes) =>
            progression({
                gagnes: plus,
                etoiles: Object.fromEntries(gagnes.slice(0, n).map((id) => [id, 7])),
            });
        expect(TOTAL).toBe(219);
        const juste = Math.ceil((POUR_LE_RAPPEL - NIVEAUX.length) / 2);
        expect(rappelOuvert(avec(juste - 1))).toBe(false);
        expect(rappelOuvert(avec(juste))).toBe(true);
        expect(rappelOuvert(avec(72, gagnes.slice(0, -1)))).toBe(false);
        expect(rappelOuvert(avec(0, [...gagnes, EPREUVES.at(-1).id]))).toBe(true);
    });
});
