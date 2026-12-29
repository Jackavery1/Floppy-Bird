/** Appels au classement mondial. Absent de l'hébergement ? Le jeu n'affiche rien. */
import { isDevUsed } from '../devMode.js';
import { isSpecialSkin } from '../skins/index.js';
import { STORAGE_KEYS } from '../storageKeys.js';

const DELAI_MS = 8000;

export function classementActif() {
    return import.meta.env?.VITE_CLASSEMENT === '1';
}

/** Jour local du joueur, comme le défi du jour. */
export function jourLocal(date = new Date()) {
    const deux = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

/** @typedef {{ mode: 'classique' | 'hardcore' | 'defi', difficulte: string, jour?: string, perso?: string }} Tableau */

/** Tableau de la partie, ou `null` si elle ne compte pas (entraînement, skin aux règles spéciales). */
export function tableauDePartie(scene) {
    if (scene.trainingMode || isDevUsed()) return null;
    const difficulte = scene.difficulty;
    if (scene.playMode === 'daily') return { mode: 'defi', difficulte, jour: jourLocal() };
    if (isSpecialSkin(scene.activeSkinId ?? 'classic')) return null;
    return { mode: scene.hardcoreMode ? 'hardcore' : 'classique', difficulte };
}

async function appeler(chemin, options) {
    const reponse = await fetch(new URL(chemin, document.baseURI), {
        ...options,
        signal: AbortSignal.timeout(DELAI_MS),
    });
    const corps = await reponse.json().catch(() => ({}));
    if (!reponse.ok) throw new Error(corps.erreur ?? 'indisponible');
    return corps;
}

const poster = (chemin, corps) =>
    appeler(chemin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corps),
    });

const commencer = (tableau) => ({
    tableau,
    publiee: false,
    jeton: poster('api/partie', {}).then(
        ({ jeton }) => jeton,
        () => null
    ),
});

/** À appeler en début de partie. Le jeton vaut `null` hors ligne. */
export function ouvrirPartie(scene) {
    const tableau = classementActif() ? tableauDePartie(scene) : null;
    scene.round.partieEnLigne = tableau && commencer(tableau);
}

/** La même chose avec un personnage de l'aventure : chacun a son classement. */
export function ouvrirPartieLibre({ libre, difficulte, hardcore, ralenti }) {
    if (!classementActif() || isDevUsed() || ralenti !== 1) return null;
    return commencer({ mode: hardcore ? 'hardcore' : 'classique', difficulte, perso: libre });
}

/** @param {Tableau} tableau */
export function lireClassement(tableau) {
    return appeler(`api/classement?${new URLSearchParams(tableau)}`);
}

/** Clé tirée au hasard : elle prouve que le pseudo est bien le sien. */
function cleDuJoueur() {
    const nouvelle = () =>
        Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
            n.toString(16).padStart(2, '0')
        ).join('');
    try {
        const cle = localStorage.getItem(STORAGE_KEYS.playerKey) ?? nouvelle();
        localStorage.setItem(STORAGE_KEYS.playerKey, cle);
        return cle;
    } catch {
        return nouvelle();
    }
}

export async function publier(partie, score, nom) {
    const jeton = await partie.jeton;
    if (!jeton) throw new Error('hors-ligne');
    const resultat = await poster('api/classement', {
        ...partie.tableau,
        score,
        nom,
        jeton,
        cle: cleDuJoueur(),
    });
    partie.publiee = true;
    return resultat;
}
