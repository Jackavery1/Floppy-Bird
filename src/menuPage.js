/** Page de menu ouverte, et ce qu'elle propose. */
import { getRival } from './friendChallenge.js';
import { isBirdFound } from './hiddenBird.js';
import { isModeOpen } from './unlocks.js';

/** @typedef {'home' | 'endless'} MenuPage */

/** @type {MenuPage | null} */
let page = null;

/** @returns {MenuPage} */
export function getMenuPage() {
    page ??= getRival() ? 'endless' : 'home';
    return page;
}

/** @param {MenuPage} next */
export function setMenuPage(next) {
    page = next;
}

/** Boutons affichés, dans l'ordre du clavier. @returns {string[]} */
export function menuPageControls() {
    if (getMenuPage() === 'home') {
        return [
            'menuAdventure',
            ...(isModeOpen('endless') ? ['menuEndless'] : []),
            ...(isModeOpen('endless') && isBirdFound() ? ['menuBird'] : []),
            'menuOptions',
        ];
    }
    return [
        'menuDiffEasy',
        'menuDiffNormal',
        'menuDiffHard',
        'menuStart',
        ...(isModeOpen('daily') ? ['menuDaily'] : []),
        'menuScores',
        'menuOptions',
        'menuSkins',
        'menuBack',
    ];
}
