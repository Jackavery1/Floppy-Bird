import { describe, it, expect, vi, afterEach } from 'vitest';
import { GAME_CONFIG } from '../src/config.js';
import { computeLetterboxSize } from '../src/viewport.js';

vi.mock('../src/ui/a11y/uiDomAccessibility.js', () => ({
    initAccessibilityLayer: vi.fn(),
    syncAccessibilityLayer: vi.fn(),
    bindAccessibilityAction: vi.fn(),
    setAccessibilityControlVisible: vi.fn(),
    setupMenuAccessibility: vi.fn(),
    announceAccessibility: vi.fn(),
    hideAllAccessibilityControls: vi.fn(),
}));

describe('appBootstrap', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('resizeGameCanvas applique le letterbox au canvas', async () => {
        vi.stubGlobal('window', {
            innerWidth: 800,
            innerHeight: 600,
            visualViewport: null,
        });
        vi.stubGlobal('document', {
            body: { clientWidth: 800, clientHeight: 600, style: {} },
        });
        vi.stubGlobal('getComputedStyle', () => ({
            paddingTop: '0',
            paddingRight: '0',
            paddingBottom: '0',
            paddingLeft: '0',
        }));

        const canvas = { width: 0, height: 0, style: {}, parentElement: { style: {} } };
        const { resizeGameCanvas } = await import('../src/appBootstrap.js');
        const result = resizeGameCanvas({ canvas });

        // 600 px de haut pour un monde de 512 : rendu ×2 pour garder des textes nets.
        expect(canvas.width).toBe(GAME_CONFIG.width * 2);
        expect(canvas.height).toBe(GAME_CONFIG.height * 2);
        expect(result.targetW).toBeGreaterThan(0);
        expect(result.targetH).toBeGreaterThan(0);
    });

    it('resizeGameCanvas letterbox sur le client body', async () => {
        vi.stubGlobal('window', {
            innerWidth: 390,
            innerHeight: 844,
            visualViewport: { width: 390, height: 844, offsetTop: 0, offsetLeft: 0 },
        });
        vi.stubGlobal('document', {
            body: {
                clientWidth: 390,
                clientHeight: 844,
                style: { paddingTop: '44px', paddingBottom: '34px' },
            },
        });
        vi.stubGlobal('getComputedStyle', () => ({
            paddingTop: '44',
            paddingRight: '0',
            paddingBottom: '34',
            paddingLeft: '0',
        }));

        const canvas = { width: 0, height: 0, style: {}, parentElement: { style: {} } };
        const { resizeGameCanvas } = await import('../src/appBootstrap.js');
        const result = resizeGameCanvas({ canvas });
        const expectedH = computeLetterboxSize(
            390,
            766,
            GAME_CONFIG.width,
            GAME_CONFIG.height
        ).height;
        expect(result.targetH).toBe(expectedH);
        expect(result.offsetTop).toBe(44);
    });

    it('resizeGameCanvas réduit le letterbox quand visualViewport rétrécit (clavier)', async () => {
        vi.stubGlobal('window', {
            innerWidth: 390,
            innerHeight: 844,
            visualViewport: { width: 390, height: 620, offsetTop: 22, offsetLeft: 0 },
        });
        vi.stubGlobal('document', {
            body: { clientWidth: 390, clientHeight: 844, style: {} },
        });
        vi.stubGlobal('getComputedStyle', () => ({
            paddingTop: '0',
            paddingRight: '0',
            paddingBottom: '0',
            paddingLeft: '0',
        }));

        const container = { style: {} };
        const canvas = { width: 0, height: 0, style: {}, parentElement: container };
        const { resizeGameCanvas } = await import('../src/appBootstrap.js');
        const result = resizeGameCanvas({ canvas });
        const expectedH = computeLetterboxSize(
            390,
            620,
            GAME_CONFIG.width,
            GAME_CONFIG.height
        ).height;
        expect(result.targetH).toBe(expectedH);
        expect(container.style.top).toBe('22px');
        expect(parseFloat(container.style.left)).toBeGreaterThanOrEqual(0);
    });

    it('hideLoadingScreen masque le chargement et marque le document', async () => {
        const loading = { classList: { add: vi.fn() } };
        const doc = {
            getElementById: vi.fn(() => loading),
            documentElement: { classList: { add: vi.fn() } },
        };
        const { hideLoadingScreen } = await import('../src/appBootstrap.js');
        hideLoadingScreen(doc);

        expect(loading.classList.add).toHaveBeenCalledWith('hidden');
        expect(doc.documentElement.classList.add).toHaveBeenCalledWith('game-ready');
    });

    it('onGameReady synchronise le thème shell puis masque le chargement', async () => {
        vi.stubEnv('DEV', false);
        vi.stubEnv('VITE_ENABLE_TEST_SEAM', '');
        const addListener = vi.fn();
        vi.stubGlobal('window', {
            innerWidth: 390,
            innerHeight: 844,
            addEventListener: addListener,
            visualViewport: { addEventListener: addListener },
        });
        const loading = { classList: { add: vi.fn() } };
        const dataset = {};
        vi.stubGlobal('document', {
            getElementById: vi.fn(() => loading),
            documentElement: { dataset, classList: { add: vi.fn() } },
            body: { clientWidth: 390, clientHeight: 844 },
            querySelector: vi.fn(() => ({ setAttribute: vi.fn() })),
            querySelectorAll: vi.fn(() => [{ setAttribute: vi.fn() }]),
        });
        vi.stubGlobal('getComputedStyle', () => ({
            paddingTop: '0',
            paddingRight: '0',
            paddingBottom: '0',
            paddingLeft: '0',
        }));

        const game = { canvas: { width: 0, height: 0, style: {}, parentElement: { style: {} } } };
        const { onGameReady } = await import('../src/appBootstrap.js');
        onGameReady(game);

        expect(dataset.theme).toMatch(/^(day|night)$/);
        expect(addListener).toHaveBeenCalled();
        expect(loading.classList.add).toHaveBeenCalledWith('hidden');
    });

    it('shouldInstallTestSeam est false sans DEV ni VITE_ENABLE_TEST_SEAM', async () => {
        vi.stubEnv('DEV', false);
        vi.stubEnv('VITE_ENABLE_TEST_SEAM', '');
        const { shouldInstallTestSeam } = await import('../src/appBootstrap.js');
        expect(shouldInstallTestSeam()).toBe(false);
    });

    it('shouldInstallTestSeam est true avec VITE_ENABLE_TEST_SEAM', async () => {
        vi.stubEnv('DEV', false);
        vi.stubEnv('VITE_ENABLE_TEST_SEAM', 'true');
        const { shouldInstallTestSeam } = await import('../src/appBootstrap.js');
        expect(shouldInstallTestSeam()).toBe(true);
    });

    it('ensureTitleFontLoaded attend le chargement de Press Start 2P si disponible', async () => {
        const load = vi.fn(() => Promise.resolve([]));
        const ready = Promise.resolve();
        const { ensureTitleFontLoaded } = await import('../src/appBootstrap.js');
        await ensureTitleFontLoaded({ fonts: { load, ready } });
        expect(load).toHaveBeenCalledWith('12px "Press Start 2P"');
        expect(load).toHaveBeenCalledWith('16px "Press Start 2P"');
    });
});
