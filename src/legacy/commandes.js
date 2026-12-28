/** Boutons et fenêtres du mode aventure, en HTML par-dessus le canvas. */
import { isolerFenetre } from '../fenetreIsolee.js';
import { cycleSoundLevel, formatSoundLabel, isMusicEnabled, toggleMusic } from '../audio.js';
import { GAME_STATE } from '../gameState.js';
import { insecables, t } from '../i18n.js';
import { syncShellViewport } from '../shellViewport.js';
import { ETAPES } from './tutoriel.js';
import { VOLS } from './vols.js';

const ECHAP_IGNORE_MS = 150;

/** @param {string} balise @param {Record<string, any>} [proprietes] @param {(Node | string)[]} [enfants] */
export function element(balise, proprietes = {}, enfants = []) {
    const noeud = Object.assign(document.createElement(balise), proprietes);
    if (proprietes.textContent) noeud.textContent = insecables(proprietes.textContent);
    noeud.append(...enfants);
    return noeud;
}

function bouton(texte, action, className = '') {
    const noeud = element('button', { type: 'button', textContent: texte, className });
    noeud.addEventListener('click', (event) => {
        event.stopPropagation();
        action();
    });
    return noeud;
}

/** Le son se règle sans quitter l'épreuve. */
export function reglagesDuSon() {
    const regler = (texte, action) => {
        const noeud = bouton(texte(), () => {
            action();
            noeud.textContent = texte();
        });
        return noeud;
    };
    return element('div', { className: 'legacy-son' }, [
        regler(() => t('SON · {level}', { level: formatSoundLabel() }), cycleSoundLevel),
        regler(
            () => t('MUSIQUE · {state}', { state: isMusicEnabled() ? 'ON' : 'OFF' }),
            toggleMusic
        ),
    ]);
}

/** Bouton posé dans le coin du jeu : pause pendant une épreuve, passer pendant un film. */
export function creerCommandes({ onPause, onPasser }) {
    const pause = bouton('', onPause, 'legacy-coin legacy-pause');
    pause.setAttribute('aria-label', t('Pause'));
    const passer = bouton(t('Passer'), onPasser, 'legacy-coin');
    const conteneur = document.getElementById('game-container') ?? document.body;
    conteneur.append(pause, passer);
    const montrer = (/** @type {'pause' | 'passer' | null} */ nom) => {
        pause.hidden = nom !== 'pause';
        passer.hidden = nom !== 'passer';
    };
    montrer(null);
    return {
        montrer,
        detruire() {
            pause.remove();
            passer.remove();
        },
    };
}

/**
 * @param {{ titre: string, contenu?: (Node | string)[], actions: { texte: string, detail?: Node[], action: () => void, bloque?: boolean, faite?: boolean }[], onEchap: () => void, depart?: HTMLElement | null, lire?: boolean }} options
 * La première action encore à faire est mise en avant et reçoit le focus : Espace ou Entrée la
 * lance. `depart` désigne un autre élément ; `lire` laisse la fenêtre en haut de son contenu.
 */
export function ouvrirFenetre({ titre, contenu = [], actions, onEchap, depart, lire = false }) {
    document.getElementById('legacy-fenetre')?.remove();
    const fenetre = /** @type {HTMLDialogElement} */ (
        element('dialog', { id: 'legacy-fenetre', className: 'legacy-fenetre' })
    );
    fenetre.setAttribute('aria-labelledby', 'legacy-titre');
    const fermerPuis = (action) => () => {
        fenetre.close();
        fenetre.remove();
        // Dans l'aventure, on repart en vol ; au menu, le zoom reste permis.
        syncShellViewport(document.documentElement.dataset.gameState ?? GAME_STATE.PLAYING);
        action();
    };
    const boutons = actions.map(({ texte, detail = [], action, bloque = false }) => {
        const noeud = Object.assign(bouton(texte, fermerPuis(action)), { disabled: bloque });
        noeud.append(...detail);
        return noeud;
    });
    fenetre.append(
        element('h2', { id: 'legacy-titre', textContent: titre }),
        ...contenu,
        element('div', { className: 'legacy-actions' }, boutons)
    );
    isolerFenetre(fenetre);
    fenetre.addEventListener('cancel', (event) => {
        event.preventDefault();
        // L'appui sur Échap qui ouvre la fenêtre ne doit pas la refermer.
        if (performance.now() - ouverte > ECHAP_IGNORE_MS) fermerPuis(onEchap)();
    });
    document.body.append(fenetre);
    const ouverte = performance.now();
    fenetre.showModal();
    // Une fenêtre se lit : on peut zoomer dessus. En vol, non.
    syncShellViewport(GAME_STATE.MENU);
    const prochain = actions.findIndex(({ bloque, faite }) => !bloque && !faite);
    const conseille = depart ?? boutons[Math.max(0, prochain)];
    conseille?.classList.add('principal');
    // La fenêtre s'ouvre sur son titre, sauf si l'élément conseillé est plus bas que l'écran.
    conseille?.focus({ preventScroll: true });
    if (lire) fenetre.scrollTop = 0;
    else conseille?.scrollIntoView({ block: 'nearest' });
    return { fermer: () => fermerPuis(() => {})(), fermerPuis };
}

/** @param {any} scene épreuve en cours */
export function ouvrirPause(scene) {
    const { lecon, vol } = scene.partie;
    const consigne = lecon ? ETAPES[Math.min(lecon.etape, 2)] : VOLS[vol].consigne;
    ouvrirFenetre({
        titre: t('Pause'),
        contenu: [element('p', { textContent: consigne }), reglagesDuSon()],
        actions: [
            { texte: t('Reprendre'), action: () => scene.reprendre() },
            { texte: t('Recommencer'), action: () => scene.recommencer() },
            lecon
                ? { texte: t('Passer le tutoriel'), action: () => scene.finirTutoriel() }
                : scene.libre
                  ? {
                        texte: t('Changer de personnage'),
                        action: () => scene.onQuitter('endless'),
                    }
                  : { texte: t('Choisir une épreuve'), action: () => scene.choisir() },
        ],
        onEchap: () => scene.reprendre(),
    });
}
