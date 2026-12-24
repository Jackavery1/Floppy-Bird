/** Une note attrapée se joue avec l'instrument du personnage, et la suivante monte d'un degré. */
import { playTone } from './audioSynthesis.js';

/** Gamme pentatonique mineure : aucune note ne sonne faux sur les morceaux. */
const DEGRES = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
const LA = 440;

/**
 * `octave` : transposition. `voix` : une forme d'onde, un rapport de fréquence, un volume.
 * `glisse` : la note part d'à côté et rejoint sa hauteur.
 */
const INSTRUMENTS = {
    riffbec: {
        duree: 0.2,
        voix: [
            ['sawtooth', 1, 0.1],
            ['sawtooth', 1.5, 0.06],
        ],
    },
    boulonbat: {
        octave: -1,
        duree: 0.08,
        voix: [
            ['square', 1, 0.12],
            ['triangle', 2.7, 0.1],
        ],
    },
    escarbille: { duree: 0.16, glisse: 0.7, voix: [['sawtooth', 1, 0.12]] },
    hurlotte: { duree: 0.28, glisse: 0.5, voix: [['triangle', 1, 0.22]] },
    grondin: {
        octave: -2,
        duree: 0.34,
        voix: [
            ['triangle', 1, 0.34],
            ['sine', 2, 0.14],
        ],
    },
    orguepe: {
        duree: 0.3,
        voix: [
            ['square', 1, 0.06],
            ['square', 2, 0.04],
            ['sine', 0.5, 0.14],
        ],
    },
    theremite: { duree: 0.36, glisse: 0.8, voix: [['sine', 1, 0.24]] },
    accordillo: {
        duree: 0.22,
        voix: [
            ['square', 1, 0.07],
            ['square', 1.008, 0.07],
        ],
    },
    xylofaon: {
        octave: 1,
        duree: 0.14,
        voix: [
            ['sine', 1, 0.26],
            ['sine', 3, 0.1],
        ],
    },
    cornemouette: {
        duree: 0.3,
        voix: [
            ['sawtooth', 1, 0.08],
            ['sawtooth', 0.5, 0.05],
        ],
    },
    contrebasset: {
        octave: -1,
        duree: 0.24,
        voix: [
            ['triangle', 1, 0.3],
            ['sawtooth', 1, 0.04],
        ],
    },
    // Le chef : tout l'orchestre à la fois.
    maestro: {
        duree: 0.26,
        voix: [
            ['triangle', 1, 0.16],
            ['sawtooth', 2, 0.04],
            ['sine', 0.5, 0.14],
        ],
    },
    metrognome: { octave: 1, duree: 0.05, voix: [['square', 1, 0.12]] },
};

/** @param {any} ctx @param {string} musicien @param {number} rang @param {number} [hauteur] celle de la musique */
export function playInstrument(ctx, musicien, rang, hauteur = 1) {
    const { octave = 0, duree, glisse, voix } = INSTRUMENTS[musicien] ?? INSTRUMENTS.riffbec;
    // La mélodie monte, puis redescend, au lieu de repartir d'un coup du bas.
    const tour = (DEGRES.length - 1) * 2;
    const place = rang % tour;
    const degre = DEGRES[place < DEGRES.length ? place : tour - place];
    const note = LA * hauteur * 2 ** (octave + degre / 12);
    for (const [type, rapport, volume] of voix) {
        const freqAt = note * rapport;
        playTone(ctx, {
            type,
            duration: duree,
            peakGain: volume,
            freqAt: glisse ? freqAt * glisse : freqAt,
            freqRamp: glisse ? freqAt : undefined,
        });
    }
}
