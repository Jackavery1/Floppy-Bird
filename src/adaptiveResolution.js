/** Baisse la résolution du canvas quand l'appareil n'arrive pas à suivre. */
import { isAdventureRunning } from './adventure.js';
import { GAME_STATE } from './gameState.js';
import { changeRenderScale, getRenderScale, rememberRenderScale } from './renderScale.js';

const WARMUP_MS = 500;
const WINDOW_MS = 1000;
/** Au-delà (moins de 45 img/s), l'image est jugée saccadée. */
const SLOW_FRAME_MS = 22;
/** Gain minimal pour garder une résolution réduite. */
const MIN_GAIN = 0.85;

/**
 * Reçoit la durée médiane d'image d'une fenêtre de mesure et rend le facteur à appliquer.
 * Si même le facteur 1 n'apporte rien (écran bridé à 30 img/s), la netteté d'origine revient.
 * @param {number} initialScale
 */
export function createResolutionPolicy(initialScale) {
    let scale = initialScale;
    let slowMedian = null;
    let done = scale === 1;
    return {
        isDone: () => done,
        /** @param {number} median */
        next(median) {
            if (done) return scale;
            if (scale === 1) {
                done = true;
                if (median > slowMedian * MIN_GAIN) scale = initialScale;
            } else if (median > SLOW_FRAME_MS) {
                slowMedian ??= median;
                scale -= 1;
            }
            return scale;
        },
    };
}

/** @param {number[]} values */
export function medianOf(values) {
    return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/**
 * @param {import('phaser').Game} game
 * @param {() => void} onChange recale la taille CSS du canvas
 */
export function initAdaptiveResolution(game, onChange, now = () => performance.now()) {
    const policy = createResolutionPolicy(getRenderScale());
    if (policy.isDone() || !game.events?.on) return;
    let deltas = [];
    let last = null;
    let start = null;

    const restart = () => {
        deltas = [];
        last = null;
        start = null;
    };

    const onFrame = () => {
        const time = now();
        // Jamais pendant une partie : le changement coûte une image et gênerait un saut.
        const playing = game.scene.getScene('GameScene')?.state === GAME_STATE.PLAYING;
        if (playing || isAdventureRunning(game)) return restart();
        start ??= time;
        if (last !== null && time - start > WARMUP_MS) deltas.push(time - last);
        last = time;
        if (time - start < WARMUP_MS + WINDOW_MS || !deltas.length) return;

        const scale = policy.next(medianOf(deltas));
        restart();
        if (scale !== getRenderScale()) {
            changeRenderScale(game, scale);
            rememberRenderScale(scale);
            onChange();
        }
        if (policy.isDone()) game.events.off('prestep', onFrame);
    };
    // Début d'image : le rendu suit aussitôt. Après le rendu, un appui tombant avant l'image
    // suivante serait perdu, car Phaser n'aurait ni caméra ni objets touchables à jour.
    game.events.on('prestep', onFrame);
}
