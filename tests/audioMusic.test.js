import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const param = () => ({
    value: 1,
    cancelScheduledValues: vi.fn(),
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
});
const sources = [];
const gains = [];
const ctx = {
    currentTime: 0,
    createGain: () => {
        const node = { context: ctx, gain: param(), connect: vi.fn() };
        gains.push(node);
        return node;
    },
    createBufferSource: () => {
        const node = {
            context: ctx,
            connect: vi.fn(),
            start: vi.fn(),
            stop: vi.fn(),
            playbackRate: param(),
        };
        sources.push(node);
        return node;
    },
    decodeAudioData: vi.fn(async () => buffer),
};
const samples = new Float32Array(1000);
samples.fill(0.5, 100, 900);
const buffer = { sampleRate: 1000, duration: 1, getChannelData: () => samples };

vi.mock('../src/audioEngine.js', () => ({
    getAudioContext: () => ctx,
    getMasterNode: () => ({}),
}));

import * as music from '../src/audioMusic.js';

describe('audioMusic', () => {
    let store;

    beforeEach(() => {
        store = {};
        sources.length = 0;
        gains.length = 0;
        vi.stubGlobal('localStorage', {
            getItem: (key) => store[key] ?? null,
            setItem: (key, value) => (store[key] = value),
        });
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) }))
        );
        music.resetMusicForTests({ menu: '/menu.mp3', jeu: '/jeu.mp3' });
    });

    afterEach(() => vi.unstubAllGlobals());

    it('retire le silence de l’encodeur MP3 des bornes de boucle', () => {
        expect(music.findLoopBounds(buffer)).toEqual({ start: 0.1, end: 0.9 });
    });

    it('joue la piste en boucle, une seule source à la fois', async () => {
        await music.playMusic('menu');
        await music.playMusic('menu');
        expect(sources).toHaveLength(1);
        expect(sources[0]).toMatchObject({ loop: true, loopStart: 0.1, loopEnd: 0.9 });
        await music.playMusic('jeu', { restart: true });
        expect(sources[0].stop).toHaveBeenCalled();
        expect(sources).toHaveLength(2);
    });

    it('joue l’introduction une fois, puis tourne sur la boucle de fin', async () => {
        music.resetMusicForTests({ jeu: '/jeu.mp3' }, { jeu: 0.5 });
        await music.playMusic('jeu');
        expect(sources[0].start).toHaveBeenCalledWith(0, 0.1);
        expect(sources[0].loopStart).toBeCloseTo(0.4);
        expect(sources[0].loopEnd).toBe(0.9);
    });

    it('deux démarrages pendant le chargement ne superposent pas deux musiques', async () => {
        await Promise.all([music.playMusic('jeu'), music.playMusic('jeu', { restart: true })]);
        expect(sources).toHaveLength(1);
    });

    it('un changement d’écran pendant le chargement annule la piste', async () => {
        const loading = music.playMusic('menu');
        music.stopMusic();
        await loading;
        expect(sources).toHaveLength(0);
    });

    it('sans piste dédiée, hardcore et défi prennent la musique du jeu', () => {
        expect(music.resolveTrack('hardcore')).toBe('jeu');
        expect(music.resolveTrack('defi')).toBe('jeu');
        music.resetMusicForTests({});
        expect(music.resolveTrack('menu')).toBeNull();
        expect(music.hasMusic()).toBe(false);
    });

    it('ne garde décodés que le menu et une seule piste de partie', async () => {
        music.resetMusicForTests({ menu: '/menu.mp3', jeu: '/jeu.mp3', defi: '/defi.mp3' });
        await music.playMusic('defi');
        await music.playMusic('jeu', { restart: true });
        await music.playMusic('jeu', { restart: true });
        expect(fetch).toHaveBeenCalledTimes(2);
        await music.playMusic('defi', { restart: true });
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    it('à la mort : la piste ralentit, sa conclusion joue une fois, puis le menu revient', async () => {
        music.resetMusicForTests({ menu: '/m.mp3', jeu: '/j.mp3', 'fin-jeu': '/f.mp3' });
        await music.playMusic('jeu');
        await music.endMusic();
        expect(sources[0].playbackRate.linearRampToValueAtTime).toHaveBeenCalled();
        expect(sources[0].stop).toHaveBeenCalled();
        expect(sources[1].track).toBe('fin-jeu');
        expect(sources[1].loop).toBeFalsy();
        sources[1].onended();
        await vi.waitFor(() => expect(sources).toHaveLength(3));
        expect(sources[2].track).toBe('menu');
    });

    it('rejouer pendant la conclusion la remplace, sans retour au menu', async () => {
        music.resetMusicForTests({ menu: '/m.mp3', jeu: '/j.mp3', 'fin-jeu': '/f.mp3' });
        await music.playMusic('jeu');
        await music.endMusic();
        await music.playMusic('jeu', { restart: true });
        sources[1].onended();
        await Promise.resolve();
        expect(sources.map(({ track }) => track)).toEqual(['jeu', 'fin-jeu', 'jeu']);
    });

    it('sans fichier de conclusion ou musique coupée, la mort reste silencieuse', async () => {
        await music.playMusic('jeu');
        await music.endMusic();
        expect(sources).toHaveLength(1);
        await expect(music.endMusic()).resolves.toBeUndefined();
    });

    it('un fichier illisible laisse le jeu sans musique, sans erreur', async () => {
        ctx.decodeAudioData.mockRejectedValueOnce(new Error('format'));
        await expect(music.playMusic('jeu')).resolves.toBeUndefined();
        expect(sources).toHaveLength(0);
    });

    it('le réglage coupe la musique puis la relance', async () => {
        store['floppy-bird-music'] = '0';
        await music.playMusic('menu');
        expect(sources).toHaveLength(0);
        expect(music.toggleMusic()).toBe(true);
        await vi.waitFor(() => expect(sources).toHaveLength(1));
    });

    it('la pause baisse le volume, la reprise le rétablit', async () => {
        await music.playMusic('jeu');
        const ramps = gains[0].gain.linearRampToValueAtTime;
        music.duckMusic(true);
        const low = ramps.mock.lastCall[0];
        music.duckMusic(false);
        expect(low).toBeLessThan(ramps.mock.lastCall[0]);
    });
});
