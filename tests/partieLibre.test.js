import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setRivalForTests } from '../src/friendChallenge.js';
import { isBirdFound } from '../src/hiddenBird.js';
import { loadBestScoreAny, saveHighScore } from '../src/highScores.js';
import { creerHasard, faitNuit, niveauLibre } from '../src/legacy/infini.js';
import { avancer, creerPartieLibre } from '../src/legacy/logique.js';
import { MONDES } from '../src/legacy/niveaux.js';
import { marquerGagne } from '../src/legacy/progression.js';
import {
    choisirPerso,
    estClassique,
    persoChoisi,
    persosDisponibles,
    persoVoisin,
    recordDe,
    tableauLocal,
} from '../src/persos.js';
import { loadLeaderboard, saveToLeaderboard } from '../src/storage.js';

const DECISION = 8;
const FAISCEAU = 120;
const BUT = 18;

const copier = (etat) => ({
    ...etat,
    oiseau: { ...etat.oiseau },
    tirs: etat.tirs.map((tir) => ({ ...tir })),
    obstacles: etat.obstacles.map((obstacle) => ({ ...obstacle })),
    notes: etat.notes.map((note) => ({ ...note })),
    infini: {
        ...etat.infini,
        fantome: { ...etat.infini.fantome, commande: { ...etat.infini.fantome.commande } },
        nuits: [...etat.infini.nuits],
        tirs: [...etat.infini.tirs],
    },
});

/** Le hasard d'une partie, relu au même endroit par toutes ses copies. */
function hasardPartage(graine) {
    const tirage = creerHasard(graine);
    const suite = [];
    return (etat) => {
        etat.infini.lu ??= 0;
        etat.infini.hasard = () => {
            while (suite.length <= etat.infini.lu) suite.push(tirage());
            return suite[etat.infini.lu++];
        };
        return etat;
    };
}

/** Meilleur score atteint sans un choc, jusqu'à `BUT`. */
function volerSansChoc(monde, graine) {
    const niveau = { ...niveauLibre(monde), dessinPiege: null };
    const relier = hasardPartage(graine);
    // Le début est déjà posé : la suite prend la file là où le vrai hasard s'est arrêté.
    let parties = [relier(creerPartieLibre(niveau, 'normal', graine))];
    let record = 0;
    while (parties.length && record < BUT) {
        const suivantes = new Map();
        for (const partie of parties)
            for (const commandes of partie.vol === 'theremine'
                ? [70, 150, 230, 310, 390].map((cible) => ({ cible }))
                : [{}, { appui: true, tenu: true }]) {
                const essai = relier(copier(partie));
                let blesse = false;
                for (let i = 0; i < DECISION && !blesse; i++) {
                    essai.invincible = 0;
                    const appui = commandes.appui && i === 0;
                    blesse = avancer(essai, { ...commandes, appui }).includes('blessure');
                }
                if (blesse) continue;
                record = Math.max(record, essai.score);
                const { oiseau: o } = essai;
                const cle = [
                    Math.round(o.y / 6),
                    Math.round(o.vy),
                    o.sens,
                    o.replonge,
                    o.rang,
                    o.glisse >> 3,
                    o.air >> 3,
                ].join();
                if (!suivantes.has(cle)) suivantes.set(cle, essai);
            }
        parties = [...suivantes.values()].sort((a, b) => a.oiseau.y - b.oiseau.y);
        if (parties.length > FAISCEAU) {
            const pas = parties.length / FAISCEAU;
            parties = Array.from({ length: FAISCEAU }, (_, i) => parties[Math.floor(i * pas)]);
        }
    }
    return record;
}

describe('partie libre : le parcours sans fin', () => {
    it.each([...Object.keys(MONDES), 'maestro'])(
        '%s peut toujours passer',
        { timeout: 60_000 },
        (monde) => {
            for (const graine of [1, 2]) expect(volerSansChoc(monde, graine)).toBe(BUT);
        }
    );

    it('la même graine donne le même parcours, une autre en donne un autre', () => {
        const hauteurs = (graine) =>
            creerPartieLibre(niveauLibre('riffbec'), 'normal', graine).obstacles.map(({ y }) => y);
        expect(hauteurs(7)).toEqual(hauteurs(7));
        expect(hauteurs(7)).not.toEqual(hauteurs(8));
    });

    it('finit au premier choc, sauf avec un cœur gagné', () => {
        const partie = creerPartieLibre(niveauLibre('riffbec'), 'normal', 3);
        expect(partie.coeurs).toBe(1);
        for (let i = 0; i < 400 && !partie.fini; i++) avancer(partie);
        expect(partie.fini).toBe('perdu');
        expect(creerPartieLibre(niveauLibre('riffbec'), 'normal', 3, true).coeursMax).toBe(1);
    });

    it('la mémoire ne grossit pas avec la distance, et la nuit revient', () => {
        const partie = creerPartieLibre(niveauLibre('theremite'), 'easy', 4);
        let nuit = false;
        for (let i = 0; i < 9000; i++) {
            partie.coeurs = 3;
            avancer(partie, { cible: 230 });
            nuit ||= faitNuit(partie);
        }
        expect(partie.obstacles.length).toBeLessThan(40);
        expect(partie.notes.length).toBeLessThan(80);
        expect(nuit).toBe(true);
    });
});

describe('partie libre : les personnages', () => {
    beforeEach(() => {
        const store = {};
        vi.stubGlobal('localStorage', {
            getItem: (cle) => store[cle] ?? null,
            setItem: (cle, valeur) => (store[cle] = valeur),
        });
    });
    afterEach(() => {
        setRivalForTests(null);
        vi.unstubAllGlobals();
    });

    it('on a Riffbec, puis chacun dès son premier niveau, et Maestro à la fin', () => {
        expect(persosDisponibles()).toEqual(['riffbec']);
        marquerGagne('boulonbat-1', 0);
        expect(persosDisponibles()).toEqual(['riffbec', 'boulonbat']);
        marquerGagne('final', 0);
        expect(persosDisponibles()).toContain('maestro');
        expect(persosDisponibles()).not.toContain('floppy');
    });

    it('un grand score avec n’importe qui fait venir Floppy', () => {
        saveHighScore(50, 'normal', 0, false, 'perso-grondin');
        expect(loadBestScoreAny()).toBe(50);
        expect(isBirdFound()).toBe(true);
        expect(persosDisponibles()).toContain('floppy');
    });

    it('retient le choix, et passe de l’un à l’autre', () => {
        marquerGagne('boulonbat-1', 0);
        const scene = { bird: { setSkin: vi.fn() } };
        choisirPerso(scene, 'boulonbat');
        expect(persoChoisi()).toBe('boulonbat');
        expect(persoVoisin(1)).toBe('riffbec');
        choisirPerso(scene, persoVoisin(-1));
        expect(persoChoisi()).toBe('riffbec');
        expect(estClassique('riffbec') && estClassique('floppy')).toBe(true);
        expect(estClassique('boulonbat')).toBe(false);
    });

    it('chacun a ses scores ; Riffbec et Floppy gardent le tableau d’origine', () => {
        saveHighScore(12, 'normal', 0, false, tableauLocal('hurlotte'));
        saveToLeaderboard(12, 'normal', false, tableauLocal('hurlotte'));
        saveHighScore(30, 'normal', 0, false, tableauLocal('riffbec'));
        expect(recordDe('hurlotte', 'normal', false)).toBe(12);
        expect(recordDe('hurlotte', 'normal', true)).toBe(0);
        expect(recordDe('floppy', 'normal', false)).toBe(30);
        expect(loadLeaderboard('normal', false, 'perso-hurlotte')).toHaveLength(1);
        expect(loadLeaderboard('normal')).toHaveLength(0);
    });
});
