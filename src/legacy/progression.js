/** Avancée du mode aventure, gardée sur l'appareil. */
import { noteStorageWriteFailure } from '../storageFail.js';
import { STORAGE_KEYS } from '../storageKeys.js';
import { estMeilleure } from './tournee.js';

/** Ce qui repart de zéro avec une nouvelle aventure. Trophées, scores et records restent. */
const PARTIE = ['gagnes', 'passees', 'notes', 'films', 'etoiles', 'vue', 'aide'];

/** @returns {{ vue: boolean, tuto: boolean, gagnes: string[], passees: string[], notes: Record<string, number>, aide: boolean, tournee: null | { boss: number, pas: number }, films: string[], etoiles: Record<string, number>, acquis: string[], autre: null | Record<string, any> }} */
export function lireProgression() {
    try {
        const lu = JSON.parse(localStorage.getItem(STORAGE_KEYS.legacy) ?? '{}') ?? {};
        return {
            vue: lu.vue === true,
            // Qui a déjà gagné une épreuve sait voler.
            tuto: lu.tuto === true || (Array.isArray(lu.gagnes) && lu.gagnes.length > 0),
            gagnes: Array.isArray(lu.gagnes) ? lu.gagnes : [],
            passees: Array.isArray(lu.passees) ? lu.passees : [],
            notes: lu.notes && typeof lu.notes === 'object' ? lu.notes : {},
            aide: lu.aide === true,
            tournee: Number.isInteger(lu.tournee?.boss) ? lu.tournee : null,
            films: Array.isArray(lu.films) ? lu.films : [],
            etoiles: lu.etoiles && typeof lu.etoiles === 'object' ? lu.etoiles : {},
            acquis: Array.isArray(lu.acquis) ? lu.acquis : [],
            autre: Array.isArray(lu.autre?.gagnes) ? lu.autre : null,
        };
    } catch {
        return {
            vue: false,
            tuto: false,
            gagnes: [],
            passees: [],
            notes: {},
            aide: false,
            tournee: null,
            films: [],
            etoiles: {},
            acquis: [],
            autre: null,
        };
    }
}

function enregistrer(progression) {
    try {
        localStorage.setItem(STORAGE_KEYS.legacy, JSON.stringify(progression));
    } catch {
        noteStorageWriteFailure();
    }
}

/** Épreuves faites, dans cette aventure ou une autre : ce qu'elles ont ouvert le reste. */
export function dejaFaites({ gagnes, passees, acquis } = lireProgression()) {
    return [...new Set([...gagnes, ...passees, ...acquis])];
}

const partieDe = (progression) => Object.fromEntries(PARTIE.map((cle) => [cle, progression[cle]]));

/** L'histoire reprend au début ; l'aventure en cours est mise de côté. */
export function nouvelleAventure() {
    const { tournee, ...progression } = lireProgression();
    enregistrer({
        tuto: true,
        tournee,
        acquis: dejaFaites(progression),
        autre: partieDe(progression),
    });
}

/** Échange l'aventure en cours et celle mise de côté. */
export function changerAventure() {
    const progression = lireProgression();
    if (!progression.autre) return;
    enregistrer({
        ...progression,
        ...partieDe(progression.autre),
        acquis: dejaFaites(progression),
        autre: partieDe(progression),
    });
}

export function marquerIntroVue() {
    enregistrer({ ...lireProgression(), vue: true });
}

/** Un film ne se lance tout seul qu'une fois ; il se revoit ensuite quand on veut. @param {string} film */
export function marquerFilm(film) {
    // L'affiche d'un duel revient à chaque combat : rien à retenir.
    if (film.startsWith('duel-')) return;
    const progression = lireProgression();
    enregistrer({ ...progression, films: [...new Set([...progression.films, film])] });
}

/** @param {boolean} aide cœurs infinis */
export function marquerAide(aide) {
    enregistrer({ ...lireProgression(), aide });
}

/** @param {{ boss: number, pas: number }} resultat @returns {boolean} nouveau record */
export function marquerTournee(resultat) {
    const progression = lireProgression();
    if (!estMeilleure(resultat, progression.tournee)) return false;
    enregistrer({ ...progression, tournee: resultat });
    return true;
}

/** Ce que les trophées ont besoin de savoir. */
export function resumeAventure() {
    const { gagnes, notes, tournee } = lireProgression();
    return {
        gagnes,
        notes: Object.values(notes).reduce((total, n) => total + n, 0),
        tournee: tournee?.boss ?? 0,
    };
}

export function marquerTuto() {
    enregistrer({ ...lireProgression(), tuto: true });
}

/** @param {string} id @param {number} notes notes attrapées @param {number} [etoiles] masque, voir `etoiles.js` */
export function marquerGagne(id, notes, etoiles = 1) {
    const progression = lireProgression();
    enregistrer({
        ...progression,
        gagnes: [...new Set([...progression.gagnes, id])],
        notes: { ...progression.notes, [id]: Math.max(notes, progression.notes[id] ?? 0) },
        // Une étoile gagnée le reste, même si la partie suivante est moins belle.
        etoiles: { ...progression.etoiles, [id]: (progression.etoiles[id] ?? 0) | etoiles },
    });
}

/** Épreuve passée après plusieurs échecs : la suite s'ouvre, sans étoile. @param {string} id */
export function marquerPassee(id) {
    const progression = lireProgression();
    enregistrer({ ...progression, passees: [...new Set([...progression.passees, id])] });
}
