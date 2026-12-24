/**
 * Emporter sa partie ailleurs : du site vers l'application, ou d'un téléphone à l'autre.
 * Tout tient dans un code à copier ; rien ne passe par un serveur.
 */
import { STORAGE_KEYS } from './storageKeys.js';

const ENTETE = 'MAESTRO1.';
const PREFIXES = ['flappy-bird-', 'floppy-bird-', 'legacy-'];
/** Propre à l'appareil : l'emporter n'aurait pas de sens. */
const RESTE_ICI = [STORAGE_KEYS.renderScale];
const LIMITE = 200_000;

const estDuJeu = (cle) =>
    PREFIXES.some((prefixe) => cle.startsWith(prefixe)) && !RESTE_ICI.includes(cle);
const cles = (stockage) =>
    Array.from({ length: stockage.length }, (_, i) => stockage.key(i)).filter(estDuJeu);

/** @returns {string} */
export function creerCode(stockage = localStorage) {
    const contenu = Object.fromEntries(cles(stockage).map((cle) => [cle, stockage.getItem(cle)]));
    const octets = new TextEncoder().encode(JSON.stringify(contenu));
    return ENTETE + btoa(Array.from(octets, (octet) => String.fromCharCode(octet)).join(''));
}

/** @param {string} code @returns {Record<string, string> | null} rien si le code est abîmé */
export function lireCode(code) {
    const propre = code.replace(/\s/g, '');
    if (!propre.startsWith(ENTETE) || propre.length > LIMITE) return null;
    try {
        const binaire = atob(propre.slice(ENTETE.length));
        const texte = new TextDecoder().decode(Uint8Array.from(binaire, (c) => c.charCodeAt(0)));
        const entrees = Object.entries(JSON.parse(texte));
        const valide = entrees.every(
            ([cle, valeur]) => estDuJeu(cle) && typeof valeur === 'string'
        );
        return valide && entrees.length ? Object.fromEntries(entrees) : null;
    } catch {
        return null;
    }
}

/** Remplace la partie de cet appareil. @returns {boolean} faux si rien n'a changé */
export function appliquerCode(code, stockage = localStorage) {
    const contenu = lireCode(code);
    if (!contenu) return false;
    const avant = Object.fromEntries(cles(stockage).map((cle) => [cle, stockage.getItem(cle)]));
    const remplacer = (valeurs) => {
        for (const cle of cles(stockage)) stockage.removeItem(cle);
        for (const [cle, valeur] of Object.entries(valeurs)) stockage.setItem(cle, valeur);
    };
    try {
        remplacer(contenu);
        return true;
    } catch {
        // Mémoire pleine : la partie d'avant revient.
        remplacer(avant);
        return false;
    }
}

/** Demande au navigateur de ne pas effacer la partie quand il manque de place. */
export function garderLaPartie(nav = navigator) {
    nav.storage?.persist?.().catch(() => {});
}
