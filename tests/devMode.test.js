import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appliquerProfil, aUneCopie, PROFILS, reprendreMaSauvegarde } from '../src/dev/profils.js';
import { isDevMode, shouldShowDevButton } from '../src/devMode.js';
import { STORAGE_KEYS } from '../src/storageKeys.js';
import { isModeOpen } from '../src/unlocks.js';
import { isBirdFound } from '../src/hiddenBird.js';

describe('mode développeur', () => {
    beforeEach(() => {
        const store = {};
        Object.defineProperties(store, {
            getItem: { value: (cle) => store[cle] ?? null },
            setItem: { value: (cle, valeur) => (store[cle] = String(valeur)) },
            removeItem: { value: (cle) => delete store[cle] },
            clear: { value: () => Object.keys(store).forEach((cle) => delete store[cle]) },
        });
        vi.stubGlobal('localStorage', store);
    });
    afterEach(() => vi.unstubAllGlobals());

    it('se montre avec ?dev ou npm run dev, et se cache avec ?dev=0', () => {
        const avec = (search, env) => {
            vi.stubGlobal('location', { search });
            return [isDevMode(), shouldShowDevButton(env)];
        };
        const [enLigne, local] = [{ DEV: false }, { DEV: true, MODE: 'development' }];
        expect(avec('', enLigne)).toEqual([false, false]);
        expect(avec('?dev', enLigne)).toEqual([true, true]);
        expect(avec('', local)).toEqual([false, true]);
        expect(avec('?dev=0', local)).toEqual([false, false]);
    });

    it('un profil remplace la progression, puis la vraie sauvegarde revient', () => {
        localStorage.setItem(STORAGE_KEYS.meta, 'à moi');
        localStorage.setItem(STORAGE_KEYS.language, 'en');
        appliquerProfil('Tout premier lancement');
        expect(localStorage.getItem(STORAGE_KEYS.meta)).toBeNull();
        expect(localStorage.getItem(STORAGE_KEYS.language)).toBe('en');
        expect(isModeOpen('endless')).toBe(false);

        appliquerProfil('Après Larsen (sans fin ouvert)');
        expect([isModeOpen('endless'), isModeOpen('daily')]).toEqual([true, false]);
        appliquerProfil('Tout gagné, Floppy trouvé');
        expect([isModeOpen('daily'), isBirdFound()]).toEqual([true, true]);
        expect(Object.keys(PROFILS)).toHaveLength(7);

        reprendreMaSauvegarde();
        expect(localStorage.getItem(STORAGE_KEYS.meta)).toBe('à moi');
        expect([aUneCopie(), isBirdFound()]).toEqual([false, false]);
    });
});
