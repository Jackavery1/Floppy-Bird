/**
 * La musique revient avec les couleurs : étouffée au départ, claire quand le lieu revit.
 * Tant qu'un monde n'a pas sa propre piste, sa hauteur le distingue des autres.
 */
import { musiqueDuMonde, setMusicTone } from '../audio.js';

const ETOUFFE = 700;
const CLAIR = 18000;
/** Part de l'épreuve à partir de laquelle la musique est tout à fait claire. */
const CLAIR_A = 0.6;
/** Sous l'eau, même ranimée, la musique garde du flou. */
const PLAFONDS = { grondin: 3200 };

/** Vitesse de lecture, donc hauteur, de la piste commune. */
const HAUTEURS = {
    riffbec: 1,
    boulonbat: 0.94,
    escarbille: 1.04,
    hurlotte: 0.97,
    grondin: 0.86,
    orguepe: 0.92,
    theremite: 1.06,
    accordillo: 1.02,
    xylofaon: 1.09,
    cornemouette: 1.05,
    contrebasset: 0.89,
    metrognome: 0.96,
};

/** @param {{ monde: string, relais?: boolean, type: string, musique: any }} niveau */
export function pisteDe({ monde, relais, type, musique }) {
    // Les boss gardent la piste la plus dure ; le Silence peut avoir la sienne.
    const lieu = relais ? 'final' : type === 'boss' ? 'boss' : monde;
    const piste = musiqueDuMonde(lieu, musique);
    return { piste, hauteur: piste === musique && !relais ? (HAUTEURS[monde] ?? 1) : 1 };
}

/** @param {string} monde @param {number} part épreuve accomplie, de 0 à 1 */
export function coupure(monde, part) {
    const clarte = Math.min(1, Math.max(0, part) / CLAIR_A);
    return Math.min(PLAFONDS[monde] ?? CLAIR, ETOUFFE * (CLAIR / ETOUFFE) ** clarte);
}

export function eclaircir(monde, part, hauteur) {
    setMusicTone({ cutoff: coupure(monde, part), rate: hauteur });
}

export const sonNormal = () => setMusicTone();
