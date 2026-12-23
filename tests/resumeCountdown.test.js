import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/sceneFlowOverlays.js', () => ({ clearPauseOverlay: vi.fn() }));

import {
    cancelResumeCountdown,
    isResumeCountdownActive,
    startResumeCountdown,
} from '../src/resumeCountdown.js';

describe('resumeCountdown', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const makeScene = () => ({ ui: { showResumeCount: vi.fn() } });

    it('affiche 3, 2, 1 puis reprend, en 3 secondes au plus', () => {
        const scene = makeScene();
        const onDone = vi.fn();
        startResumeCountdown(scene, onDone);
        expect(isResumeCountdownActive(scene)).toBe(true);
        vi.advanceTimersByTime(1000);
        expect(onDone).not.toHaveBeenCalled();
        vi.advanceTimersByTime(2000);
        expect(onDone).toHaveBeenCalledOnce();
        expect(scene.ui.showResumeCount.mock.calls.flat()).toEqual([3, 2, 1, null]);
        expect(isResumeCountdownActive(scene)).toBe(false);
    });

    it('annulé, il ne reprend jamais', () => {
        const scene = makeScene();
        const onDone = vi.fn();
        startResumeCountdown(scene, onDone);
        cancelResumeCountdown(scene);
        vi.advanceTimersByTime(5000);
        expect(onDone).not.toHaveBeenCalled();
    });
});
