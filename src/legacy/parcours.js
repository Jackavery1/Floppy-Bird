/**
 * Pose les obstacles et les notes d'une épreuve. Un parcours est fait d'une ou plusieurs
 * sections, chacune avec ses propres règles : c'est ce qui permet de les mélanger.
 */
import { borner } from './attaques.js';
import { SOL_Y } from './vols.js';

/** Place du personnage à l'écran : il ne bouge que de haut en bas. */
export const OISEAU_X = 72;
/** Sans fin, on accélère peu à peu, jusqu'à un plafond. */
const ACCELERATION_INFINIE = 1 / 60_000;
const ACCELERATION_MAX = 0.34;

export const LARGEUR_OBSTACLE = 44;
export const DEPART_OBSTACLES = 430;
/** Écart entre un bloc et les notes qui le contournent. */
const NOTE_PRES_BLOC = 40;
/** Le second passage d'un obstacle double est plus large, mais sans notes. */
const AISE = 1.15;
const ENTRE_SECTIONS = 90;

/** @typedef {import('./niveaux.js').Section} Section */

/** Second passage : dessous s'il y a la place, sinon dessus. */
const autrePassage = (y, deux) => (y + deux < SOL_Y - 70 ? deux : -deux);

/**
 * @param {any} etat @param {Section} section @param {number} x0 place du premier obstacle
 * @returns {number} place de la section suivante
 */
export function poserSection(etat, section, x0) {
    const {
        passages = [],
        ecart = 150,
        espacement = 200,
        blocs = false,
        melodie = false,
        deux = 0,
        balancement = 0,
        rythme = 0.03,
        pulsation = 0,
        notesTous = 1,
        notesPar = 3,
        // Les longs couloirs serrés ne comptent pas un point par planche.
        points = espacement < 100 ? 4 : 1,
    } = section;
    // Un bloc est plus petit quand le jeu est plus facile ; une ouverture, plus grande.
    const taille = blocs ? ecart / etat.reglage.ecart : ecart * etat.reglage.ecart;
    if (!melodie)
        passages.forEach((y, i) =>
            etat.obstacles.push({
                x: x0 + i * espacement,
                y,
                centre: y,
                ecart: taille,
                taille,
                bloc: blocs,
                autre: deux ? autrePassage(y, deux) : 0,
                aise: AISE,
                balancement,
                rythme,
                pulsation,
                phase: etat.obstacles.length * 1.7,
                point: (i + 1) % points === 0,
            })
        );
    // Les notes suivent le chemin libre : les ouvertures, ou le côté le plus large d'un bloc.
    const chemin = passages.map((y) => {
        if (!blocs) return y;
        const dessus = y - ecart / 2;
        const dessous = y + ecart / 2;
        return dessus > SOL_Y - dessous ? dessus - NOTE_PRES_BLOC : dessous + NOTE_PRES_BLOC;
    });
    for (let i = 0; i < passages.length - 1; i += notesTous) {
        for (let n = 1; n <= notesPar; n++) {
            const part = n / (notesPar + 1);
            etat.notes.push({
                x: x0 + LARGEUR_OBSTACLE / 2 + (i + part) * espacement,
                y: chemin[i] + (chemin[i + 1] - chemin[i]) * part,
                prise: false,
            });
        }
    }
    return x0 + (passages.length - 1) * espacement + Math.max(espacement, 150) + ENTRE_SECTIONS;
}

/** @param {any} etat */
export function poserParcours(etat) {
    const { niveau } = etat;
    let x = DEPART_OBSTACLES;
    let fin = x;
    for (const section of niveau.sections ?? [niveau]) {
        const { espacement = 200, passages = [] } = section;
        fin = x + Math.max(0, passages.length - 1) * espacement;
        x = poserSection(etat, section, x);
    }
    /** Le dernier obstacle franchi, plus un temps pour souffler. */
    etat.fin = fin + 120;
}

/** Fait vivre un obstacle : il monte, descend, se resserre. */
export function animerObstacle(obstacle, temps) {
    const angle = temps * obstacle.rythme + obstacle.phase;
    obstacle.y = obstacle.centre + obstacle.balancement * Math.sin(angle);
    obstacle.ecart =
        obstacle.taille * (1 - obstacle.pulsation * (0.5 + 0.5 * Math.sin(angle * 1.3)));
}

/**
 * Courants d'air ou d'eau : des colonnes régulières qui poussent, vers le haut puis vers le bas.
 * @param {{ courants?: { tous: number, large: number, force: number } }} niveau
 * @param {number} x place dans le parcours @returns {number} poussée, négative vers le haut
 */
export function courantA({ courants }, x) {
    if (!courants || x < DEPART_OBSTACLES) return 0;
    const place = x - DEPART_OBSTACLES;
    if (place % courants.tous > courants.large) return 0;
    return Math.floor(place / courants.tous) % 2 ? courants.force : -courants.force;
}

/** Vitesse de défilement à cet instant. */
export function vitesseDe({ niveau, reglage, temps, distance, fin, infini }) {
    const { vitesse = 2.4, elan = 0, course = 0 } = niveau;
    const acceleration = infini
        ? Math.min(ACCELERATION_MAX, distance * ACCELERATION_INFINIE)
        : course * borner(distance / (fin || 1), 0, 1);
    return vitesse * reglage.vitesse * (1 + elan * Math.sin(temps * 0.017) + acceleration);
}
