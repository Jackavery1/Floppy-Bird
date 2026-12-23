import { describe, expect, it, vi } from 'vitest';
import { applySkyTheme, SKY_CYCLE, skyThemeForScore } from '../src/skyThemes.js';
import { createBaseScene, createSpriteMock } from './helpers/phaserMock.js';

describe('skyThemes', () => {
    it('change de décor tous les 15 points puis recommence', () => {
        expect(skyThemeForScore(0, 'day')).toBe('day');
        expect(skyThemeForScore(14, 'day')).toBe('day');
        expect(skyThemeForScore(15, 'day')).toBe('dusk');
        expect(skyThemeForScore(15 * SKY_CYCLE.length, 'day')).toBe('day');
        expect(skyThemeForScore(15, 'night')).toBe('aurora');
    });

    it('teinte le décor et ne refait rien si le thème est déjà en place', () => {
        const scene = createBaseScene();
        scene._sky = createSpriteMock();
        scene._clouds = [createSpriteMock()];
        scene._hills = { far: createSpriteMock(), near: createSpriteMock() };
        scene._groundSprite = createSpriteMock();
        scene._celestial = createSpriteMock();
        applySkyTheme(scene, 'dusk');
        applySkyTheme(scene, 'dusk');
        expect(scene._sky.setTexture).toHaveBeenCalledOnce();
        expect(scene._sky.setTexture).toHaveBeenCalledWith('sky-dusk');
        expect(scene._hills.far.setTint).toHaveBeenCalled();
    });

    it('fondu en partie : un sprite de transition, aucun changement immédiat', () => {
        const scene = createBaseScene();
        scene._sky = createSpriteMock();
        scene.add.sprite = vi.fn(createSpriteMock);
        applySkyTheme(scene, 'aurora', { animate: true });
        expect(scene._skyFade).toBeTruthy();
        expect(scene._sky.setTexture).not.toHaveBeenCalled();
    });
});
