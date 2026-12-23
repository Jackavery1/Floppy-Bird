/**
 * Mode développeur : `?dev` dans l'adresse, ou `npm run dev`. `?dev=0` cache le bouton.
 * Il sert à essayer le jeu, donc aucun score n'est publié pendant ce temps.
 */
const param = () =>
    typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('dev');

export function isDevMode() {
    const value = param();
    return value !== null && value !== '0';
}

/** Vitest se déclare aussi en développement : on ne montre rien dans les tests. */
export function shouldShowDevButton(env = import.meta.env) {
    return isDevMode() || (env?.DEV === true && env.MODE !== 'test' && param() === null);
}

/** Réglages du panneau, lus par l'aventure. */
export const cheats = { hearts: false, speed: 1 };

let used = false;
export function markDevUsed() {
    used = true;
}
export const isDevUsed = () => used || isDevMode();
