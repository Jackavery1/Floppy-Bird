import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/renderScale.js', () => {
    let scale = 3;
    return {
        getRenderScale: () => scale,
        rememberRenderScale: vi.fn(),
        changeRenderScale: vi.fn((_game, next) => (scale = next)),
    };
});
import {
    createResolutionPolicy,
    initAdaptiveResolution,
    medianOf,
} from '../src/adaptiveResolution.js';
import { changeRenderScale } from '../src/renderScale.js';

describe('adaptiveResolution', () => {
    it('ne touche à rien quand l’appareil suit', () => {
        const policy = createResolutionPolicy(3);
        expect(policy.next(16.7)).toBe(3);
        expect(policy.isDone()).toBe(false);
    });

    it('descend d’un cran à la fois et s’arrête dès que c’est fluide', () => {
        const policy = createResolutionPolicy(3);
        expect(policy.next(45)).toBe(2);
        expect(policy.next(17)).toBe(2);
    });

    it('garde le facteur 1 s’il apporte un vrai gain', () => {
        const policy = createResolutionPolicy(3);
        policy.next(50);
        expect(policy.next(33)).toBe(1);
        expect(policy.next(17)).toBe(1);
        expect(policy.isDone()).toBe(true);
    });

    it('rend la netteté si l’écran est simplement bridé à 30 img/s', () => {
        const policy = createResolutionPolicy(3);
        policy.next(33);
        policy.next(33);
        expect(policy.next(33)).toBe(3);
        expect(policy.isDone()).toBe(true);
    });

    it('n’a rien à faire en résolution 1', () => {
        expect(createResolutionPolicy(1).isDone()).toBe(true);
    });

    it('ignore une image isolée très longue', () => {
        expect(medianOf([16, 17, 400, 16, 17])).toBe(17);
    });

    it('attend la fin de la partie pour changer de résolution', () => {
        const scene = { state: 'playing' };
        let frame;
        const game = {
            events: { on: (_e, fn) => (frame = fn), off: vi.fn() },
            scene: { getScene: () => scene },
        };
        let time = 0;
        const onChange = vi.fn();
        initAdaptiveResolution(game, onChange, () => time);
        const run = (ms) => {
            for (const end = time + ms; time < end; time += 40) frame();
        };
        run(4000);
        expect(changeRenderScale).not.toHaveBeenCalled();
        scene.state = 'menu';
        run(1700);
        expect(changeRenderScale).toHaveBeenCalledWith(game, 2);
        expect(onChange).toHaveBeenCalledTimes(1);
    });
});
