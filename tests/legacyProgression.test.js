import { beforeEach, describe, expect, it, vi } from 'vitest';
import { launchAdventure, leaveAdventure } from '../src/adventure.js';
import {
    changerAventure,
    dejaFaites,
    marquerAide,
    marquerTournee,
    resumeAventure,
    lireProgression,
    marquerGagne,
    marquerIntroVue,
    marquerPassee,
    nouvelleAventure,
} from '../src/legacy/progression.js';
import { STORAGE_KEYS } from '../src/storageKeys.js';

vi.mock('../src/sceneFlow.js', () => ({ showMenu: vi.fn() }));
vi.mock('../src/sceneFlowOverlays.js', () => ({ exitMenuForRound: vi.fn() }));

describe('progression du mode aventure', () => {
    beforeEach(() => {
        const memoire = new Map();
        vi.stubGlobal('localStorage', {
            getItem: (cle) => memoire.get(cle) ?? null,
            setItem: (cle, valeur) => memoire.set(cle, valeur),
        });
    });

    it('retient le film vu, les épreuves gagnées et le meilleur nombre de notes', () => {
        marquerIntroVue();
        marquerGagne('riffbec-1', 12);
        marquerGagne('riffbec-1', 5);
        marquerPassee('riffbec-2');
        marquerPassee('riffbec-2');
        expect(lireProgression()).toEqual({
            vue: true,
            tuto: true,
            gagnes: ['riffbec-1'],
            passees: ['riffbec-2'],
            notes: { 'riffbec-1': 12 },
            aide: false,
            tournee: null,
            films: [],
            etoiles: { 'riffbec-1': 1 },
            acquis: [],
            autre: null,
        });
    });

    it('garde la meilleure tournée et les cœurs infinis', () => {
        marquerAide(true);
        expect(marquerTournee({ boss: 4, pas: 9000 })).toBe(true);
        expect(marquerTournee({ boss: 3, pas: 100 })).toBe(false);
        expect(marquerTournee({ boss: 4, pas: 8000 })).toBe(true);
        expect(lireProgression()).toMatchObject({ aide: true, tournee: { boss: 4, pas: 8000 } });
        expect(resumeAventure()).toMatchObject({ tournee: 4, notes: 0 });
    });

    it('une nouvelle aventure repart au début, sans rien refermer ni effacer', () => {
        marquerIntroVue();
        marquerGagne('riffbec-1', 12, 3);
        marquerPassee('riffbec-2');
        marquerTournee({ boss: 4, pas: 9000 });
        nouvelleAventure();
        expect(lireProgression()).toMatchObject({ vue: false, tuto: true, gagnes: [], notes: {} });
        expect(lireProgression().tournee).toEqual({ boss: 4, pas: 9000 });
        expect(dejaFaites()).toEqual(['riffbec-1', 'riffbec-2']);

        marquerGagne('riffbec-1', 2);
        changerAventure();
        expect(lireProgression()).toMatchObject({
            vue: true,
            gagnes: ['riffbec-1'],
            passees: ['riffbec-2'],
            notes: { 'riffbec-1': 12 },
            etoiles: { 'riffbec-1': 3 },
        });
        changerAventure();
        expect(lireProgression().notes).toEqual({ 'riffbec-1': 2 });
        expect(lireProgression().autre.autre).toBeUndefined();
    });

    it('sans autre aventure, il n’y a rien à échanger', () => {
        marquerGagne('riffbec-1', 12);
        changerAventure();
        expect(lireProgression().gagnes).toEqual(['riffbec-1']);
    });

    it('repart de zéro si la sauvegarde est illisible', () => {
        for (const abime of ['{', '3', 'null', '{"gagnes":4,"notes":1}']) {
            localStorage.setItem(STORAGE_KEYS.legacy, abime);
            expect(lireProgression()).toEqual({
                vue: false,
                tuto: false,
                gagnes: [],
                passees: [],
                notes: {},
                aide: false,
                tournee: null,
                films: [],
                etoiles: {},
                acquis: [],
                autre: null,
            });
        }
    });
});

describe('entrée et sortie du mode aventure', () => {
    const creerScene = (state = 'menu') => ({
        state,
        difficulty: 'normal',
        scene: { sleep: vi.fn(), wake: vi.fn() },
        game: { scene: { add: vi.fn(), remove: vi.fn() } },
    });
    const charger = async () => ({ LegacyScene: class {} });

    beforeEach(() => {
        const classes = new Set();
        vi.stubGlobal('document', {
            documentElement: {
                classList: {
                    add: (nom) => classes.add(nom),
                    remove: (nom) => classes.delete(nom),
                    toggle: () => {},
                    contains: (nom) => classes.has(nom),
                },
                dataset: {},
            },
            getElementById: () => null,
            querySelector: () => null,
        });
    });

    it('endort le menu, lance l’aventure, puis revient', async () => {
        const scene = creerScene();
        await launchAdventure(scene, charger);
        expect(scene.scene.sleep).toHaveBeenCalledOnce();
        const [cle, , demarrer, options] = scene.game.scene.add.mock.calls[0];
        expect([cle, demarrer, options.difficulte]).toEqual(['LegacyScene', true, 'normal']);
        options.onQuitter();
        expect(scene.game.scene.remove).toHaveBeenCalledWith('LegacyScene');
        expect(scene.scene.wake).toHaveBeenCalledOnce();
    });

    it('ne démarre pas hors du menu, ni si le chargement échoue', async () => {
        const enJeu = creerScene('playing');
        await launchAdventure(enJeu, charger);
        const horsLigne = creerScene();
        await launchAdventure(horsLigne, () => Promise.reject(new Error('réseau')));
        for (const scene of [enJeu, horsLigne]) {
            expect(scene.game.scene.add).not.toHaveBeenCalled();
            expect(scene.scene.sleep).not.toHaveBeenCalled();
        }
        expect(leaveAdventure).toBeTypeOf('function');
    });
});
