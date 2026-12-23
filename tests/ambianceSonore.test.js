import { afterEach, describe, expect, it, vi } from 'vitest';
import { playInstrument } from '../src/audioInstruments.js';
import { coupure, pisteDe } from '../src/legacy/ambianceSonore.js';
import { MONDES, NIVEAUX } from '../src/legacy/niveaux.js';

const jouees = vi.hoisted(() => []);
vi.mock('../src/audioSynthesis.js', () => ({ playTone: (_ctx, note) => jouees.push(note) }));

describe('ambiance sonore de l’aventure', () => {
    afterEach(() => jouees.splice(0));

    it('la musique s’éclaircit avec l’épreuve, jamais tout à fait sous l’eau', () => {
        const parts = [0, 0.2, 0.4, 0.6, 1].map((part) => coupure('riffbec', part));
        expect(parts[0]).toBe(700);
        expect(parts.slice(0, 4)).toEqual([...parts.slice(0, 4)].sort((a, b) => a - b));
        expect(parts[4]).toBe(parts[3]);
        expect(coupure('grondin', 1)).toBeLessThan(4000);
    });

    it('chaque monde a sa hauteur ; le Silence garde la piste d’origine', () => {
        const premiers = Object.keys(MONDES).map((m) => NIVEAUX.find((n) => n.monde === m));
        const hauteurs = premiers.map((niveau) => pisteDe(niveau).hauteur);
        expect(new Set(hauteurs).size).toBe(12);
        expect(pisteDe(NIVEAUX.at(-1)).hauteur).toBe(1);
    });

    it('chaque musicien a son timbre et la mélodie monte puis redescend', () => {
        const timbre = (nom) => {
            playInstrument({}, nom, 0);
            return JSON.stringify(jouees.splice(0));
        };
        expect(new Set(Object.keys(MONDES).map(timbre)).size).toBe(12);
        const hauteurs = Array.from({ length: 19 }, (_, rang) => {
            playInstrument({}, 'metrognome', rang);
            return jouees.splice(0)[0].freqAt;
        });
        expect(hauteurs[1]).toBeGreaterThan(hauteurs[0]);
        expect(Math.max(...hauteurs)).toBe(hauteurs[9]);
        expect(hauteurs[18]).toBe(hauteurs[0]);
    });
});
