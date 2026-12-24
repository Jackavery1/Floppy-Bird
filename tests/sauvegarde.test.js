import { describe, expect, it } from 'vitest';
import { appliquerCode, creerCode, lireCode } from '../src/sauvegarde.js';

function creerStockage(contenu = {}) {
    const memoire = new Map(Object.entries(contenu));
    return {
        get length() {
            return memoire.size;
        },
        key: (i) => [...memoire.keys()][i],
        getItem: (cle) => memoire.get(cle) ?? null,
        setItem: (cle, valeur) => memoire.set(cle, valeur),
        removeItem: (cle) => memoire.delete(cle),
        contenu: () => Object.fromEntries(memoire),
    };
}

describe('code de sauvegarde', () => {
    const depart = {
        'legacy-progression': '{"gagnes":["riffbec-1"]}',
        'floppy-bird-player-name': 'Zoé ★',
        'floppy-bird-render-scale': '2',
        'autre-site': 'secret',
    };

    it('passe d’un appareil à l’autre, sans les réglages de l’appareil ni les autres sites', () => {
        const arrivee = creerStockage({
            'legacy-derniere-apparence': 'neon',
            'floppy-bird-render-scale': '1',
            ailleurs: 'oui',
        });
        const code = creerCode(creerStockage(depart));
        expect(appliquerCode(`  ${code.slice(0, 20)}\n${code.slice(20)} `, arrivee)).toBe(true);
        expect(arrivee.contenu()).toEqual({
            'legacy-progression': depart['legacy-progression'],
            'floppy-bird-player-name': 'Zoé ★',
            'floppy-bird-render-scale': '1',
            ailleurs: 'oui',
        });
    });

    it('refuse un code abîmé ou étranger, sans toucher à la partie', () => {
        const stockage = creerStockage(depart);
        const code = creerCode(stockage);
        const etranger = `MAESTRO1.${btoa('{"autre-site":"x"}')}`;
        for (const faux of ['', 'bonjour', code.slice(0, -9), etranger, `MAESTRO1.${btoa('{}')}`]) {
            expect(lireCode(faux)).toBeNull();
            expect(appliquerCode(faux, stockage)).toBe(false);
        }
        expect(stockage.contenu()).toEqual(depart);
    });

    it('rend la partie d’avant si la mémoire est pleine', () => {
        const stockage = creerStockage({ 'legacy-progression': '{"vue":true}' });
        const code = creerCode(creerStockage(depart));
        const { setItem } = stockage;
        stockage.setItem = (cle, valeur) => {
            if (valeur === 'Zoé ★') throw new Error('plein');
            setItem(cle, valeur);
        };
        expect(appliquerCode(code, stockage)).toBe(false);
        expect(stockage.contenu()).toEqual({ 'legacy-progression': '{"vue":true}' });
    });
});
