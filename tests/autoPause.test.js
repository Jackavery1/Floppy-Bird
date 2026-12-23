import { describe, expect, it, vi } from 'vitest';
import { GAME_STATE } from '../src/gameState.js';

vi.mock('../src/audio.js', () => ({ resumeAudio: vi.fn(), suspendAudio: vi.fn() }));

import { initAutoPause } from '../src/autoPause.js';
import { resumeAudio, suspendAudio } from '../src/audio.js';

function setup(state) {
    const listeners = {};
    const doc = {
        visibilityState: 'visible',
        addEventListener: (type, fn) => (listeners[type] = fn),
    };
    const win = { addEventListener: (type, fn) => (listeners[type] = fn) };
    const scene = { state, togglePause: vi.fn() };
    initAutoPause({ scene: { getScene: () => scene } }, doc, win);
    return { doc, listeners, scene };
}

describe('autoPause', () => {
    it('met en pause et coupe le son quand l’onglet est masqué', () => {
        const { doc, listeners, scene } = setup(GAME_STATE.PLAYING);
        doc.visibilityState = 'hidden';
        listeners.visibilitychange();
        expect(scene.togglePause).toHaveBeenCalledOnce();
        expect(suspendAudio).toHaveBeenCalled();
    });

    it('au retour, rend le son mais ne relance pas la partie', () => {
        const { listeners, scene } = setup(GAME_STATE.PAUSED);
        listeners.visibilitychange();
        expect(resumeAudio).toHaveBeenCalled();
        expect(scene.togglePause).not.toHaveBeenCalled();
    });

    it('met en pause quand la fenêtre perd le focus, seulement en partie', () => {
        const playing = setup(GAME_STATE.PLAYING);
        playing.listeners.blur();
        expect(playing.scene.togglePause).toHaveBeenCalledOnce();
        const menu = setup(GAME_STATE.MENU);
        menu.listeners.blur();
        expect(menu.scene.togglePause).not.toHaveBeenCalled();
    });

    it('annule le décompte de reprise si le joueur repart', () => {
        const { listeners, scene } = setup(GAME_STATE.PAUSED);
        scene._resumeCountdown = 1;
        listeners.blur();
        expect(scene.togglePause).toHaveBeenCalledOnce();
    });
});
