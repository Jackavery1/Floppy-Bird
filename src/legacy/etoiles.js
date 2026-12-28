/** Trois étoiles par épreuve : la finir, la finir sans un choc, et un troisième défi. */
import { t } from '../i18n.js';
import { creerPartie } from './logique.js';
import { EPREUVES, NIVEAUX, RAPPEL } from './niveaux.js';

export const ETOILES = 3;
/** Toutes les notes, à quelques-unes près. */
const PART_NOTES = 0.8;
const [FINI, SANS_CHOC, DEFI] = [1, 2, 4];
/** Étoiles de l'histoire à réunir pour que Maestro remonte sur scène. */
export const POUR_LE_RAPPEL = 110;
export const TOTAL = NIVEAUX.length * ETOILES;

const notesVoulues = (total) => Math.ceil(total * PART_NOTES);

/** Nombre de notes à attraper dans une épreuve. */
export const notesDe = (niveau) => creerPartie(niveau).notes.length;

/** Étoiles d'une partie gagnée, en masque de bits. @param {any} partie @param {boolean} [aide] cœurs infinis */
export function gagner({ niveau, notes, notesPrises, chocs, difficulte }, aide = false) {
    const defi =
        niveau.type === 'boss'
            ? difficulte === 'hard' && !aide
            : notesPrises >= notesVoulues(notes.length);
    return FINI | (chocs ? 0 : SANS_CHOC) | (defi ? DEFI : 0);
}

export const compter = (masque) =>
    [FINI, SANS_CHOC, DEFI].filter((etoile) => masque & etoile).length;

/** Étoiles gardées pour une épreuve. Les anciennes sauvegardes ne retenaient que les notes. */
export function etoilesDe({ gagnes, notes, etoiles }, niveau) {
    if (!gagnes.includes(niveau.id)) return 0;
    const parNotes =
        niveau.type !== 'boss' && (notes[niveau.id] ?? 0) >= notesVoulues(notesDe(niveau));
    return FINI | (etoiles[niveau.id] ?? 0) | (parNotes ? DEFI : 0);
}

const somme = (progression, niveaux) =>
    niveaux.reduce((total, niveau) => total + compter(etoilesDe(progression, niveau)), 0);
/** Celles de l'histoire : le rappel ne compte pas pour lui-même. */
export const totalEtoiles = (progression) => somme(progression, NIVEAUX);
export const etoilesDuMonde = (progression, epreuves) =>
    somme(
        progression,
        epreuves.map(({ index }) => EPREUVES[index])
    );

/** Après la fin de l'histoire, le public en redemande. */
export const rappelOuvert = (progression) =>
    progression.gagnes.includes('final') &&
    (progression.gagnes.includes(RAPPEL.id) || totalEtoiles(progression) >= POUR_LE_RAPPEL);

/** Ce que demande chaque étoile, dans l'ordre. @returns {string[]} */
export function objectifs(niveau) {
    if (niveau.type === 'boss') return [t('Vaincre le boss'), t('Sans un choc'), t('En difficile')];
    return [
        t('Aller au bout'),
        t('Sans un choc'),
        t('Attraper {n} notes', { n: notesVoulues(notesDe(niveau)) }),
    ];
}

/** « ★★☆ » : dans l'ordre des objectifs. */
export const dessinEtoiles = (masque) =>
    [FINI, SANS_CHOC, DEFI].map((etoile) => (masque & etoile ? '★' : '☆')).join('');
