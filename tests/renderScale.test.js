import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    applyRenderScale,
    changeRenderScale,
    computeRenderScale,
    hasSoftwareRenderer,
    loadRememberedScale,
    rememberRenderScale,
} from '../src/renderScale.js';

describe('renderScale', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('suit la densité de l’écran, plafonné à 3', () => {
        expect(computeRenderScale(undefined)).toBe(1);
        expect(computeRenderScale({ innerWidth: 288, innerHeight: 512, devicePixelRatio: 1 })).toBe(
            1
        );
        expect(
            computeRenderScale({ innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1 })
        ).toBe(2);
        expect(computeRenderScale({ innerWidth: 390, innerHeight: 844, devicePixelRatio: 3 })).toBe(
            3
        );
    });

    it('donne le même facteur en portrait et en paysage', () => {
        const portrait = { innerWidth: 390, innerHeight: 844, devicePixelRatio: 1 };
        const landscape = { innerWidth: 844, innerHeight: 390, devicePixelRatio: 1 };
        expect(computeRenderScale(portrait)).toBe(computeRenderScale(landscape));
    });

    it('zoome la caméra et rend les textes à la même résolution', () => {
        const addText = vi.fn();
        const camera = { setZoom: vi.fn().mockReturnThis(), centerOn: vi.fn() };
        const scene = { cameras: { main: camera }, add: { text: addText } };
        applyRenderScale(scene, 2);
        scene.add.text(1, 2, 'A', { fontSize: '13px' });
        expect(camera.setZoom).toHaveBeenCalledWith(2);
        expect(addText).toHaveBeenCalledWith(1, 2, 'A', { resolution: 2, fontSize: '13px' });
    });

    it('change de résolution en cours de route, textes imbriqués compris', () => {
        const camera = { setZoom: vi.fn().mockReturnThis(), centerOn: vi.fn() };
        const text = { setResolution: vi.fn() };
        const nested = { setResolution: vi.fn() };
        const scene = {
            cameras: { main: camera },
            children: { list: [text, {}, { list: [nested] }] },
        };
        const game = { scale: { resize: vi.fn() }, scene: { getScene: () => scene } };
        changeRenderScale(game, 1);
        expect(game.scale.resize).toHaveBeenCalledWith(288, 512);
        expect(camera.setZoom).toHaveBeenCalledWith(1);
        expect(text.setResolution).toHaveBeenCalledWith(1);
        expect(nested.setResolution).toHaveBeenCalledWith(1);
    });

    it('reconnaît un affichage sans carte graphique', () => {
        const docWith = (name) => ({
            createElement: () => ({
                getContext: () => ({
                    getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1, loseContext: () => {} }),
                    getParameter: () => name,
                }),
            }),
        });
        expect(hasSoftwareRenderer(docWith('ANGLE (Google, SwiftShader)'))).toBe(true);
        expect(hasSoftwareRenderer(docWith('Adreno (TM) 740'))).toBe(false);
        expect(hasSoftwareRenderer({ createElement: () => ({ getContext: () => null }) })).toBe(
            true
        );
    });

    it('retient la résolution réduite une semaine', () => {
        const store = {};
        vi.stubGlobal('localStorage', {
            getItem: (key) => store[key] ?? null,
            setItem: (key, value) => (store[key] = value),
        });
        const day = 24 * 3600 * 1000;
        expect(loadRememberedScale(0)).toBe(3);
        rememberRenderScale(1, 0);
        expect(loadRememberedScale(6 * day)).toBe(1);
        expect(loadRememberedScale(8 * day)).toBe(3);
        store['floppy-bird-render-scale'] = 'abîmé';
        expect(loadRememberedScale(0)).toBe(3);
    });
});
