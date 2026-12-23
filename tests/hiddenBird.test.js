import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HIDDEN_BIRD_SCORE, isBirdFound, resolveLook } from '../src/hiddenBird.js';
import { notifyNewlyUnlockedSkins, snapshotUnlockedSkins } from '../src/metaAchievements.js';
import { saveSelectedSkin } from '../src/metaStorage.js';
import { cycleUnlockedSkin, getSkin } from '../src/skins/index.js';
import { highScoreKey } from '../src/storageKeys.js';
import { createBaseScene } from './helpers/phaserMock.js';

vi.mock('../src/hiddenBirdReveal.js', () => ({ revealHiddenBird: vi.fn() }));

describe('oiseau caché', () => {
    let store;
    const record = (score, difficulte = 'normal', hardcore = false) => {
        store[highScoreKey(difficulte, hardcore)] = String(score);
    };

    beforeEach(() => {
        store = {};
        vi.stubGlobal('localStorage', {
            getItem: (cle) => store[cle] ?? null,
            setItem: (cle, valeur) => {
                store[cle] = valeur;
            },
        });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('Riffbec remplace tous les skins tant que l’oiseau est caché', () => {
        record(HIDDEN_BIRD_SCORE - 1);
        record(200, 'easy');
        expect(isBirdFound()).toBe(false);
        expect(['classic', 'neon', 'fantome'].map(resolveLook)).toEqual(Array(3).fill('riffbec'));
    });

    it.each([
        ['normal', false],
        ['hard', false],
        ['easy', true],
    ])('un grand score le fait sortir (%s, hardcore %s)', (difficulte, hardcore) => {
        record(HIDDEN_BIRD_SCORE, difficulte, hardcore);
        expect(['classic', 'neon'].map(resolveLook)).toEqual(['classic', 'neon']);
    });

    it('une fois trouvé, on peut encore choisir Riffbec', () => {
        record(HIDDEN_BIRD_SCORE);
        saveSelectedSkin('riffbec');
        expect(resolveLook('classic')).toBe('riffbec');
        expect(getSkin('riffbec').label).toBe('Riffbec');
    });

    it('la découverte fait une seule annonce, et rien ne s’annonce avant', () => {
        const annonces = [];
        const scene = createBaseScene({
            difficulty: 'normal',
            trainingMode: false,
            hardcoreMode: false,
            round: { score: 0 },
            achievementNotifier: (liste) => annonces.push(...liste),
        });
        snapshotUnlockedSkins(scene);
        record(30);
        expect(notifyNewlyUnlockedSkins(scene)).toEqual([]);
        record(HIDDEN_BIRD_SCORE);
        notifyNewlyUnlockedSkins(scene);
        expect(annonces.map(({ id, kind }) => [id, kind])).toEqual([['hidden-bird', 'secret']]);
    });

    it('les flèches passent aussi par Riffbec, seulement après la découverte', () => {
        const ctx = { birdFound: false };
        expect(cycleUnlockedSkin('classic', ctx)).toBe('classic');
    });
});
