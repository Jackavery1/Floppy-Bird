/**
 * Phaser écoute le clavier, la souris et le toucher sur `window`. Ce qui se passe dans une fenêtre
 * HTML ne doit pas traverser jusqu'au jeu : une lettre lancerait une partie, un clic appuierait sur
 * le bouton du canvas caché derrière.
 */
const EVENEMENTS = [
    'keydown',
    'keyup',
    'mousedown',
    'mouseup',
    'touchstart',
    'touchend',
    'touchcancel',
];

/** @param {HTMLElement} fenetre */
export function isolerFenetre(fenetre) {
    for (const type of EVENEMENTS)
        fenetre.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
}
