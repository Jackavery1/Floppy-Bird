/** Une note attrapée se joue avec l'instrument du personnage, et la suivante monte d'un degré. */
import { playTone } from './audioSynthesis.js';

/** Gamme pentatonique mineure : aucune note ne sonne faux sur les morceaux. */
const DEGRES = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
const LA = 440;

/**
 * `octave` : transposition. `voix` : une forme d'onde, un rapport de fréquence, un volume.
 * `force` : pour que toutes les notes s'entendent autant, malgré des timbres très différents.
 * `glisse` : la note part d'à côté et rejoint sa hauteur.
 */
const INSTRUMENTS = {
    riffbec: {
        force: 2,
        duree: 0.2,
        voix: [
            ['sawtooth', 1, 0.1],
            ['sawtooth', 1.5, 0.06],
        ],
    },
    boulonbat: {
        force: 1.6,
        octave: -1,
        duree: 0.08,
        voix: [
            ['square', 1, 0.12],
            ['triangle', 2.7, 0.1],
        ],
    },
    escarbille: { force: 2.2, duree: 0.16, glisse: 0.7, voix: [['sawtooth', 1, 0.12]] },
    hurlotte: { duree: 0.28, glisse: 0.5, voix: [['triangle', 1, 0.22]] },
    grondin: {
        force: 0.55,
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
    theremite: { force: 0.7, duree: 0.36, glisse: 0.8, voix: [['sine', 1, 0.24]] },
    accordillo: {
        force: 1.2,
        duree: 0.22,
        voix: [
            ['square', 1, 0.07],
            ['square', 1.008, 0.07],
        ],
    },
    xylofaon: {
        force: 0.75,
        octave: 1,
        duree: 0.14,
        voix: [
            ['sine', 1, 0.26],
            ['sine', 3, 0.1],
        ],
    },
    cornemouette: {
        force: 2.2,
        duree: 0.3,
        voix: [
            ['sawtooth', 1, 0.08],
            ['sawtooth', 0.5, 0.05],
        ],
    },
    contrebasset: {
        force: 0.75,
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
    metrognome: { force: 1.9, octave: 1, duree: 0.05, voix: [['square', 1, 0.12]] },
};

/** @param {any} ctx @param {string} musicien @param {number} rang @param {number} [hauteur] celle de la musique */
export function playInstrument(ctx, musicien, rang, hauteur = 1) {
    const {
        octave = 0,
        force = 1,
        duree,
        glisse,
        voix,
    } = INSTRUMENTS[musicien] ?? INSTRUMENTS.riffbec;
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
            peakGain: volume * force,
            freqAt: glisse ? freqAt * glisse : freqAt,
            freqRamp: glisse ? freqAt : undefined,
        });
    }
}
