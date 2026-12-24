import { describe, it, expect, vi } from 'vitest';

const Phaser = { AUTO: 'AUTO' };
const initGame = vi.fn();
const onGameReady = vi.fn();
const ensureTitleFontLoaded = vi.fn(async () => {});

vi.mock('phaser', () => ({ default: Phaser }));
vi.mock('../src/phaserBootstrap.js', () => ({ initGame, showBootFailure: vi.fn() }));
vi.mock('../src/appBootstrap.js', () => ({ onGameReady, ensureTitleFontLoaded }));
vi.mock('../src/updateReload.js', () => ({ initUpdateReload: vi.fn() }));

describe('main', () => {
    it('bootstrap Phaser et enregistre onGameReady', async () => {
        vi.resetModules();
        vi.stubGlobal('document', { documentElement: {}, querySelectorAll: () => [] });
        await import('../src/main.js');
        vi.unstubAllGlobals();
        expect(ensureTitleFontLoaded).toHaveBeenCalled();
        expect(initGame).toHaveBeenCalledWith(Phaser, onGameReady);
    }, 10_000);
});
