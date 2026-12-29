import { afterEach, describe, expect, it, vi } from 'vitest';
import { jourLocal, ouvrirPartie, publier, tableauDePartie } from '../src/classement/service.js';

const scene = (extra = {}) => ({
    difficulty: 'normal',
    activeSkinId: 'classic',
    round: {},
    ...extra,
});

describe('classement mondial, côté jeu', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('choisit le tableau, et écarte les parties hors concours', () => {
        expect(tableauDePartie(scene())).toEqual({ mode: 'classique', difficulte: 'normal' });
        expect(tableauDePartie(scene({ hardcoreMode: true })).mode).toBe('hardcore');
        expect(tableauDePartie(scene({ playMode: 'daily' }))).toEqual({
            mode: 'defi',
            difficulte: 'normal',
            jour: jourLocal(),
        });
        expect(tableauDePartie(scene({ trainingMode: true }))).toBeNull();
    });

    it('n’appelle rien quand le site n’a pas de classement', () => {
        const fetch = vi.fn();
        vi.stubGlobal('fetch', fetch);
        const partie = scene();
        ouvrirPartie(partie);
        expect(partie.round.partieEnLigne).toBeNull();
        expect(fetch).not.toHaveBeenCalled();
    });

    it('demande un jeton au départ puis publie avec', async () => {
        vi.stubEnv('VITE_CLASSEMENT', '1');
        vi.stubGlobal('document', { baseURI: 'https://jeu.test/' });
        const fetch = vi
            .fn()
            .mockResolvedValueOnce(Response.json({ jeton: 'abc' }))
            .mockResolvedValueOnce(Response.json({ rang: 1, lignes: [] }));
        vi.stubGlobal('fetch', fetch);
        const { round } = scene();
        ouvrirPartie(scene({ round }));
        await publier(round.partieEnLigne, 7, 'Joris');
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
            mode: 'classique',
            difficulte: 'normal',
            score: 7,
            nom: 'Joris',
            jeton: 'abc',
            cle: expect.stringMatching(/^[0-9a-f]{32}$/),
        });
        expect(round.partieEnLigne.publiee).toBe(true);
    });

    it('partie commencée hors ligne : non publiable', async () => {
        vi.stubEnv('VITE_CLASSEMENT', '1');
        vi.stubGlobal('document', { baseURI: 'https://jeu.test/' });
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('réseau')));
        const { round } = scene();
        ouvrirPartie(scene({ round }));
        await expect(publier(round.partieEnLigne, 7, 'Joris')).rejects.toThrow('hors-ligne');
    });
});
