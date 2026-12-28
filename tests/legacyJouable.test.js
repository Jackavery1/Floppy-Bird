import { describe, expect, it } from 'vitest';
import { avancer, creerPartie } from '../src/legacy/logique.js';
import { EPREUVES } from '../src/legacy/niveaux.js';

/** Chocs reçus en gardant une seule commande, posée à l'instant `depart`. */
function chocsSansJouer(niveau, tenu, depart) {
    const etat = creerPartie(niveau, 'normal');
    etat.coeurs = 999;
    let chocs = 0;
    while (!etat.fini && etat.temps < 9000) {
        const active = tenu && etat.temps >= depart;
        if (avancer(etat, { tenu: active, appui: false }).includes('blessure')) chocs++;
    }
    return chocs;
}

const parcours = EPREUVES.filter((n) => n.type !== 'boss');
const metronomes = parcours.filter((n) => n.monde === 'metrognome');

describe('aucun niveau ne se gagne sans jouer', () => {
    it.each(parcours.map((n) => [n.id, n]))('%s : ne rien faire, ou tout tenir', (_id, niveau) => {
        const { coeurs } = creerPartie(niveau, 'normal');
        expect(chocsSansJouer(niveau, false, 0)).toBeGreaterThanOrEqual(coeurs);
        expect(chocsSansJouer(niveau, true, 0)).toBeGreaterThanOrEqual(coeurs);
    });

    it.each(metronomes.map((n) => [n.id, n]))('%s : arrêter le balancier une fois', (_id, n) => {
        for (let depart = 0; depart < 140; depart += 7)
            expect(chocsSansJouer(n, true, depart)).toBeGreaterThan(0);
    });
});
