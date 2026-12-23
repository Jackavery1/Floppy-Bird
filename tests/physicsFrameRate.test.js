import { describe, expect, it, vi } from 'vitest';
import { GAME_STATE } from '../src/gameState.js';

vi.mock('../src/sceneBackground.js', () => ({
    updateClouds: vi.fn(),
    updateHills: vi.fn(),
    updateGround: vi.fn(),
}));

import { updateSceneFrame } from '../src/sceneTick.js';

/** Scène minimale : on mesure le temps simulé reçu par les tuyaux. */
function makeScene(delta) {
    let simulated = 0;
    const scene = {
        state: GAME_STATE.PLAYING,
        game: { loop: { delta } },
        time: { timeScale: 1 },
        round: { spawnInvincible: false, jumpBufferFrames: 0, coyoteFrames: 0, score: 0 },
        bird: {
            y: 200,
            update: vi.fn(),
            getBounds: () => ({ x: 0, y: 0, width: 1, height: 1 }),
            isHittingGround: () => false,
            isOutOfBounds: () => false,
        },
        pipes: {
            topPipes: [],
            _autoSpawnEnabled: true,
            update: (step) => (simulated += step),
            isBirdInGap: () => false,
            checkCollisionWithBird: () => false,
        },
        ghost: { update: vi.fn() },
        triggerDeath: vi.fn(() => (scene.state = GAME_STATE.DYING)),
    };
    return { scene, simulated: () => simulated };
}

describe('vitesse indépendante des images par seconde', () => {
    it.each([20, 30, 45, 60, 120])('%i img/s : une seconde simulée vaut 60 pas', (fps) => {
        const { scene, simulated } = makeScene(1000 / fps);
        for (let i = 0; i < fps; i++) updateSceneFrame(scene);
        expect(simulated()).toBeCloseTo(60, 5);
    });

    it('la simulation s’arrête dès la mort, même au milieu d’une image lente', () => {
        const { scene, simulated } = makeScene(100);
        scene.bird.isHittingGround = () => true;
        updateSceneFrame(scene);
        expect(scene.triggerDeath).toHaveBeenCalledOnce();
        expect(simulated()).toBe(1);
    });
});
