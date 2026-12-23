import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('uiGameOverLoader', () => {
    beforeEach(async () => {
        vi.resetModules();
        const mod = await import('../src/ui/gameOver/uiGameOverLoader.js');
        mod.resetGameOverUILoaderForTests();
    });

    it('buildGameOverUI exige un préchargement', async () => {
        const { buildGameOverUI } = await import('../src/ui/gameOver/uiGameOverLoader.js');
        expect(() => buildGameOverUI()).toThrow(/préchargée/);
    });

    it('preloadGameOverUI charge buildGameOverUI', async () => {
        vi.doMock('../src/ui/gameOver/uiGameOver.js', () => ({
            buildGameOverUI: vi.fn(() => ({ elements: ['mock'] })),
        }));
        const loader = await import('../src/ui/gameOver/uiGameOverLoader.js');
        await loader.preloadGameOverUI();
        expect(loader.buildGameOverUI()).toEqual({ elements: ['mock'] });
    });

    it('réessaie après un chargement raté', async () => {
        let attempts = 0;
        vi.doMock('../src/ui/gameOver/uiGameOver.js', () => {
            attempts += 1;
            if (attempts === 1) throw new Error('réseau');
            return { buildGameOverUI: vi.fn() };
        });
        const loader = await import('../src/ui/gameOver/uiGameOverLoader.js');
        await expect(loader.preloadGameOverUI()).rejects.toThrow();
        vi.resetModules();
        await expect(loader.preloadGameOverUI()).resolves.toBeTypeOf('function');
    });
});
