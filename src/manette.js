/**
 * Manette : le bouton du bas vole et valide, la croix choisit, Start met en pause.
 * Elle passe par les mêmes touches et les mêmes boutons que le clavier.
 */
import { getVisibleA11yButtons } from './ui/a11y/uiDomAccessibilityFocusTrap.js';

const BOUTON = { valider: 0, retour: 1, start: 9, haut: 12, bas: 13, gauche: 14, droite: 15 };
const TOUCHES = {
    valider: [' ', 32],
    pause: ['Escape', 27],
    haut: ['ArrowUp', 38],
    bas: ['ArrowDown', 40],
};
const SEUIL = 0.5;

const enJeu = (doc) =>
    !doc.querySelector('dialog[open]') &&
    (doc.documentElement.classList.contains('partie-active') ||
        doc.documentElement.classList.contains('legacy')) &&
    doc.documentElement.dataset.gameState === 'playing';

/** Ce qui est enfoncé, croix ou bâton. @param {Gamepad} manette */
export function lireManette({ buttons, axes }) {
    const presse = (nom) => Boolean(buttons[BOUTON[nom]]?.pressed);
    const [x = 0, y = 0] = axes;
    return {
        valider: presse('valider'),
        pause: presse('start') || presse('retour'),
        haut: presse('haut') || y < -SEUIL,
        bas: presse('bas') || y > SEUIL,
        gauche: presse('gauche') || x < -SEUIL,
        droite: presse('droite') || x > SEUIL,
    };
}

/** Passe au bouton suivant ou précédent, dans la fenêtre ouverte ou dans le menu. */
function choisir(doc, sens) {
    const fenetre = [...doc.querySelectorAll('dialog[open]')].at(-1);
    const boutons = fenetre
        ? [...fenetre.querySelectorAll('button:not(:disabled), input')]
        : getVisibleA11yButtons(doc);
    if (!boutons.length) return;
    const ici = boutons.indexOf(/** @type {any} */ (doc.activeElement));
    const suivant = ici < 0 ? 0 : (ici + sens + boutons.length) % boutons.length;
    boutons[suivant].focus({ focusVisible: true });
    if (fenetre) boutons[suivant].scrollIntoView({ block: 'nearest' });
}

/** @param {ReturnType<typeof lireManette>} avant @param {ReturnType<typeof lireManette>} maintenant */
export function reagirManette(avant, maintenant, win = window) {
    const { document: doc } = win;
    const touche = (type, nom) => {
        const [key, keyCode] = TOUCHES[nom];
        win.dispatchEvent(new win.KeyboardEvent(type, { key, keyCode, cancelable: true }));
    };
    const jeu = enJeu(doc);
    for (const nom of Object.keys(maintenant)) {
        if (avant[nom] === maintenant[nom]) continue;
        const appuie = maintenant[nom];
        // Un relâchement compte toujours : la fenêtre a pu s'ouvrir pendant l'appui.
        if (TOUCHES[nom] && nom !== 'pause' && (jeu || !appuie))
            touche(appuie ? 'keydown' : 'keyup', nom);
        if (!appuie) continue;
        if (nom === 'pause') {
            const fenetre = [...doc.querySelectorAll('dialog[open]')].at(-1);
            if (fenetre?.dispatchEvent(new win.Event('cancel', { cancelable: true })))
                fenetre.close();
            if (!fenetre) {
                touche('keydown', nom);
                touche('keyup', nom);
            }
        } else if (jeu) continue;
        else if (nom === 'valider') {
            const actif = /** @type {HTMLElement} */ (doc.activeElement);
            if (actif && actif !== doc.body && actif.tagName !== 'CANVAS') actif.click();
            else choisir(doc, 1);
        } else choisir(doc, nom === 'haut' || nom === 'gauche' ? -1 : 1);
    }
}

export function initManette(win = window) {
    const nav = win.navigator;
    if (!nav?.getGamepads) return;
    let tourne = false;
    let avant = lireManette({ buttons: [], axes: [] });
    const lire = () => {
        const manette = nav.getGamepads().find(Boolean);
        if (!manette) {
            tourne = false;
            return;
        }
        const maintenant = lireManette(manette);
        reagirManette(avant, maintenant, win);
        avant = maintenant;
        win.requestAnimationFrame(lire);
    };
    win.addEventListener('gamepadconnected', () => {
        if (tourne) return;
        tourne = true;
        lire();
    });
}
