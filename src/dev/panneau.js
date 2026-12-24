/** Panneau du mode développeur : aller n'importe où dans le jeu. Chargé à la demande. */
import { isolerFenetre } from '../fenetreIsolee.js';
import { isAdventureRunning, launchAdventure, leaveAdventure } from '../adventure.js';
import { cheats, markDevUsed } from '../devMode.js';
import { GAME_STATE } from '../gameState.js';
import { element } from '../legacy/commandes.js';
import { OUVERTURE } from '../legacy/filmOuverture.js';
import { EPREUVES, ficheDe, MONDES, NIVEAUX } from '../legacy/niveaux.js';
import { startGame } from '../sceneFlow.js';
import { applyPausedState } from '../sceneFlowOverlays.js';
import {
    appliquerProfil,
    aUneCopie,
    PROFILS,
    recommencerLeJeu,
    reprendreMaSauvegarde,
} from './profils.js';

const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Ferme la partie en cours, quel que soit l'écran, et revient au menu. */
function rentrerAuMenu(game, page) {
    const jeu = game.scene.getScene('GameScene');
    if (isAdventureRunning(game)) leaveAdventure(jeu, page);
    if (jeu.state === GAME_STATE.PLAYING || jeu.state === GAME_STATE.DYING) applyPausedState(jeu);
    jeu.returnToMenu();
    return jeu;
}

/** Lance l'aventure s'il le faut, puis fait `action`. */
async function dansLAventure(game, action) {
    if (!isAdventureRunning(game)) await launchAdventure(rentrerAuMenu(game, 'home'));
    for (let i = 0; i < 50 && !game.scene.getScene('LegacyScene')?.boutons; i++) await attendre(40);
    const aventure = game.scene.getScene('LegacyScene');
    aventure.interrompre();
    action(aventure);
}

function liste(titre, options) {
    const choix = /** @type {HTMLSelectElement} */ (
        element(
            'select',
            {},
            options.map(([texte, valeur]) =>
                element('option', { textContent: texte, value: String(valeur) })
            )
        )
    );
    choix.setAttribute('aria-label', titre);
    return choix;
}

const bouton = (texte, action) => {
    const noeud = element('button', { type: 'button', textContent: texte });
    noeud.addEventListener('click', action);
    return noeud;
};

const groupe = (titre, ...enfants) =>
    element('section', {}, [
        element('h3', { textContent: titre }),
        element('div', { className: 'dev-ligne' }, enfants),
    ]);

const nomEpreuve = ({ monde, titre, relais }) =>
    relais ? `Final · ${titre}` : `${ficheDe(monde).nom} · ${titre}`;

/** @param {any} game */
export function ouvrirPanneau(game) {
    if (document.getElementById('dev-panneau')) return;
    // Le jeu entier s'arrête : on règle sans perdre de cœur.
    game.loop.sleep();
    const fenetre = /** @type {HTMLDialogElement} */ (element('dialog', { id: 'dev-panneau' }));
    const fermer = () => {
        fenetre.close();
        fenetre.remove();
        game.loop.wake();
    };
    const puis = (action) => () => {
        markDevUsed();
        fermer();
        action();
    };
    const recharger = (action) => () => {
        action();
        location.reload();
    };

    const epreuves = liste(
        'Épreuve',
        EPREUVES.map((niveau, i) => [nomEpreuve(niveau), i])
    );
    const scenes = liste('Scène du film d’ouverture', [
        ...OUVERTURE.map(({ legende }, i) => [`${i + 1}. ${legende.slice(0, 44)}…`, i]),
    ]);
    const autres = liste('Autres films', [
        ...NIVEAUX.flatMap((niveau) => {
            const { id, type, monde, titre, relais } = niveau;
            if (type !== 'boss')
                return id === `${monde}-1`
                    ? [[`${MONDES[monde].nom} se présente`, `arrivee-${monde}`]]
                    : [];
            return [
                [`${titre} débarque`, `defi-${id}`],
                [`Duel contre ${titre}`, `duel-${id}`],
                [relais ? 'La fin de l’histoire' : `Après ${titre}`, id],
            ];
        }),
        ['Le rappel', 'arrivee-maestro'],
        ['Le salut de Maestro', 'maestro-1'],
    ]);
    const difficulte = liste('Difficulté', [
        ['Facile', 'easy'],
        ['Normal', 'normal'],
        ['Difficile', 'hard'],
    ]);
    difficulte.value = game.scene.getScene('GameScene').difficulty;
    const vitesse = liste('Vitesse', [
        ['Vitesse × 0,5', 0.5],
        ['Vitesse × 1', 1],
        ['Vitesse × 2', 2],
        ['Vitesse × 4', 4],
    ]);
    vitesse.value = String(cheats.speed);
    vitesse.addEventListener('change', () => (cheats.speed = Number(vitesse.value)));
    const coeurs = /** @type {HTMLInputElement} */ (
        element('input', { type: 'checkbox', checked: cheats.hearts })
    );
    coeurs.addEventListener('change', () => (cheats.hearts = coeurs.checked));
    const score = /** @type {HTMLInputElement} */ (
        element('input', { type: 'number', min: '0', max: '999', value: '49' })
    );
    score.setAttribute('aria-label', 'Score de départ');

    const film = (nom, depart = 0) =>
        puis(() => dansLAventure(game, (a) => a.lancerFilm(nom, () => a.choisir(), depart)));

    fenetre.append(
        element('h2', { textContent: 'Mode développeur' }),
        groupe('', bouton('↺ Recommencer le jeu', recharger(recommencerLeJeu))),
        groupe(
            'Aller à une épreuve',
            epreuves,
            difficulte,
            bouton('Jouer', () =>
                puis(() =>
                    dansLAventure(game, (a) => {
                        a.difficulte = difficulte.value;
                        a.entrer(Number(epreuves.value));
                    })
                )()
            ),
            bouton(
                'Tournée des boss',
                puis(() => dansLAventure(game, (a) => a.partirEnTournee()))
            ),
            bouton(
                'Tutoriel',
                puis(() => dansLAventure(game, (a) => a.apprendre()))
            )
        ),
        groupe(
            'Pendant l’épreuve',
            element('label', {}, [coeurs, ' Cœurs infinis']),
            vitesse,
            bouton(
                'Gagner',
                puis(() => game.scene.getScene('LegacyScene')?.finir?.('gagne'))
            ),
            bouton(
                'Perdre',
                puis(() => game.scene.getScene('LegacyScene')?.finir?.('perdu'))
            )
        ),
        groupe(
            'Films',
            scenes,
            bouton('Lire d’ici', () => film('ouverture', Number(scenes.value))()),
            autres,
            bouton('Lire', () => film(autres.value)())
        ),
        groupe(
            'Mode sans fin, score de départ',
            score,
            bouton('Jouer', () =>
                puis(() => {
                    const jeu = rentrerAuMenu(game, 'endless');
                    startGame(jeu);
                    jeu.round.score = Math.max(0, Math.floor(Number(score.value)) || 0);
                    jeu.ui.updateScore(jeu.round.score);
                })()
            )
        ),
        groupe(
            'Repartir d’une sauvegarde (la tienne est mise de côté)',
            ...Object.keys(PROFILS).map((nom) =>
                bouton(
                    nom,
                    recharger(() => appliquerProfil(nom))
                )
            ),
            ...(aUneCopie()
                ? [bouton('↩ Reprendre ma sauvegarde', recharger(reprendreMaSauvegarde))]
                : [])
        ),
        groupe('', bouton('Fermer', fermer))
    );
    isolerFenetre(fenetre);
    fenetre.addEventListener('cancel', (event) => {
        event.preventDefault();
        fermer();
    });
    document.body.append(fenetre);
    fenetre.showModal();
}
