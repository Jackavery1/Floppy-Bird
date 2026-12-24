import { describe, expect, it, vi } from 'vitest';
import { initUpdateReload } from '../src/updateReload.js';

function fakeWindow({ controller = {}, gameState = 'menu' } = {}) {
    const listeners = {};
    const on = (name, listener) => (listeners[name] = listener);
    const update = vi.fn();
    const win = {
        location: { reload: vi.fn() },
        MutationObserver: class {
            constructor(callback) {
                listeners.state = callback;
            }
            observe() {}
        },
        navigator: {
            serviceWorker: {
                controller,
                addEventListener: on,
                getRegistration: async () => ({ update }),
            },
        },
        document: {
            hidden: false,
            documentElement: { dataset: { gameState } },
            querySelector: vi.fn(() => null),
            addEventListener: on,
        },
    };
    return { win, listeners, update };
}

describe('rechargement après une mise à jour', () => {
    it('recharge au menu, une seule fois', () => {
        const { win, listeners } = fakeWindow();
        initUpdateReload(win);
        listeners.state();
        expect(win.location.reload).not.toHaveBeenCalled();
        listeners.controllerchange();
        listeners.state();
        expect(win.location.reload).toHaveBeenCalledOnce();
    });

    it('attend la fin de la partie', () => {
        const { win, listeners } = fakeWindow({ gameState: 'playing' });
        initUpdateReload(win);
        listeners.controllerchange();
        expect(win.location.reload).not.toHaveBeenCalled();
        win.document.documentElement.dataset.gameState = 'menu';
        listeners.state();
        expect(win.location.reload).toHaveBeenCalledOnce();
    });

    it('ne fait rien à la première visite', () => {
        const { win, listeners } = fakeWindow({ controller: null });
        initUpdateReload(win);
        expect(listeners.controllerchange).toBeUndefined();
    });

    it('cherche une nouvelle version au retour sur un onglet laissé ouvert', async () => {
        vi.useFakeTimers();
        const { win, listeners, update } = fakeWindow();
        initUpdateReload(win);
        listeners.visibilitychange();
        vi.advanceTimersByTime(31 * 60 * 1000);
        listeners.visibilitychange();
        vi.useRealTimers();
        await vi.waitFor(() => expect(update).toHaveBeenCalledOnce());
    });
});
