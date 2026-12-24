/**
 * Une nouvelle version vient d'être mise en ligne : la page se recharge d'elle-même, mais
 * seulement au menu, jamais pendant une partie.
 */
import { GAME_STATE } from './gameState.js';

const CHECK_EVERY_MS = 30 * 60 * 1000;

export function initUpdateReload(win = window) {
    const { document: doc, navigator } = win;
    const worker = navigator.serviceWorker;
    // Première visite : la page est déjà à jour.
    if (!worker?.controller) return;
    const root = doc.documentElement;
    let ready = false;
    const reloadAtMenu = () => {
        const busy =
            root.dataset.gameState !== GAME_STATE.MENU || doc.querySelector('dialog[open]');
        if (!ready || busy) return;
        ready = false;
        win.location.reload();
    };
    worker.addEventListener('controllerchange', () => {
        ready = true;
        reloadAtMenu();
    });
    new win.MutationObserver(reloadAtMenu).observe(root, { attributeFilter: ['data-game-state'] });

    // Un onglet laissé ouvert ne chercherait jamais de nouvelle version.
    let checked = Date.now();
    doc.addEventListener('visibilitychange', () => {
        if (doc.hidden || Date.now() - checked < CHECK_EVERY_MS) return;
        checked = Date.now();
        worker.getRegistration().then((registration) => registration?.update());
    });
}
