import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setRivalForTests } from '../src/friendChallenge.js';
import { marquerGagne, marquerPassee } from '../src/legacy/progression.js';
import { menuPageControls, setMenuPage } from '../src/menuPage.js';
import { loadLastBirdSkin, saveSelectedSkin } from '../src/metaStorage.js';
import { persosDisponibles } from '../src/persos.js';
import { highScoreKey, STORAGE_KEYS } from '../src/storageKeys.js';
import { incrementRoundsStarted } from '../src/tutorialStorage.js';
import { isModeOpen } from '../src/unlocks.js';

describe('ce que l’histoire ouvre', () => {
    let store;
    beforeEach(() => {
        store = {};
        vi.stubGlobal('localStorage', {
            getItem: (cle) => store[cle] ?? null,
            setItem: (cle, valeur) => (store[cle] = valeur),
        });
        setMenuPage('home');
    });
    afterEach(() => {
        setRivalForTests(null);
        vi.unstubAllGlobals();
    });

    it('au début, l’aventure, les scores et les options seulement', () => {
        expect(menuPageControls()).toEqual(['menuAdventure', 'menuScores', 'menuOptions']);
    });

    it('chaque boss ouvre son mode, même quand l’épreuve est passée', () => {
        marquerGagne('riffbec-boss', 0);
        expect(menuPageControls()).toContain('menuEndless');
        // Jouer au mode sans fin ne transforme pas un nouveau joueur en ancien.
        incrementRoundsStarted();
        expect(isModeOpen('daily')).toBe(false);
        marquerPassee('boulonbat-boss');
        setMenuPage('endless');
        expect(menuPageControls()).toContain('menuDaily');
    });

    it('un ancien joueur et l’invité d’un ami ne perdent rien', () => {
        incrementRoundsStarted();
        expect(isModeOpen('endless') && isModeOpen('daily')).toBe(true);
        store = { [STORAGE_KEYS.veteran]: '0' };
        expect(isModeOpen('endless')).toBe(false);
        setRivalForTests({ score: 5, difficulty: 'normal', daily: false, hardcore: false });
        expect(isModeOpen('endless')).toBe(true);
    });

    it('l’oiseau caché rejoint les personnages et garde sa dernière apparence', () => {
        marquerGagne('riffbec-boss', 0);
        store[highScoreKey('normal')] = '50';
        expect(persosDisponibles()).toEqual(['riffbec', 'floppy']);
        saveSelectedSkin('neon');
        saveSelectedSkin('riffbec');
        expect(loadLastBirdSkin()).toBe('neon');
    });
});
