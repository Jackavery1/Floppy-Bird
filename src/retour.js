/**
 * Bouton « Retour » du téléphone : il recule d'une étape dans le jeu au lieu de le quitter en
 * pleine partie. Sans rien à reculer, il quitte.
 */
import { GAME_STATE, isMenuPanelOpen } from './gameState.js';
import { getMenuPage } from './menuPage.js';

/** Phaser lit `keyCode`. */
function echap(win) {
    for (const type of ['keydown', 'keyup'])
        win.dispatchEvent(
            new win.KeyboardEvent(type, { key: 'Escape', keyCode: 27, cancelable: true })
        );
}

/** @returns {boolean} une étape a été reculée ; faux à l'accueil */
export function reculer(game, win = window) {
    const fenetre = [...win.document.querySelectorAll('dialog[open]')].at(-1);
    if (fenetre) {
        const libre = fenetre.dispatchEvent(new win.Event('cancel', { cancelable: true }));
        if (libre) fenetre.close();
        return true;
    }
    if (game.scene.isActive('LegacyScene')) {
        game.scene.getScene('LegacyScene').reculer();
        return true;
    }
    const scene = game.scene.getScene('GameScene');
    if (scene.state === GAME_STATE.GAME_OVER) {
        scene.returnToMenu();
        return true;
    }
    if (scene.state === GAME_STATE.MENU && !isMenuPanelOpen(scene.ui) && getMenuPage() === 'home')
        return false;
    echap(win);
    return true;
}

/** @param {import('phaser').Game} game */
export function initRetour(game, win = window) {
    if (win.MaestroAndroid) {
        win.maestroRetour = () => reculer(game, win);
        return;
    }
    // Sur itch.io, le jeu est dans un cadre : l'historique est celui de la page autour.
    if (win.parent !== win) return;
    const { history } = win;
    const garder = () => history.pushState({ jeu: true }, '');
    // Le navigateur ignore une étape ajoutée avant que le joueur ait touché la page.
    win.addEventListener('pointerup', garder, { once: true, capture: true });
    win.addEventListener('popstate', () => {
        if (reculer(game, win)) garder();
        else history.back();
    });
}
