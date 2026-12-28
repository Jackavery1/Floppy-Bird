/**
 * Tous les scores au même endroit : ceux de l'appareil et ceux du monde, côte à côte, par
 * personnage et par difficulté ; le défi du jour ; les trophées.
 */
import { creerFormulaire, lireNomEnregistre, messageErreur } from '../classement/publication.js';
import { classementActif, jourLocal, lireClassement } from '../classement/service.js';
import { DIFFICULTY_ORDER, GAME_CONFIG } from '../config.js';
import { getDailyChallengeSummary } from '../dailyChallenge.js';
import { loadDailyCompletion, loadDailyStats } from '../dailyChallengeProgress.js';
import { isHardcoreUnlocked } from '../hardcoreUnlock.js';
import { loadBestScoreAny } from '../highScores.js';
import { t } from '../i18n.js';
import { element, ouvrirFenetre } from '../legacy/commandes.js';
import { listeTrophees } from '../legacy/extras.js';
import { estClassique, nomDe, persosDisponibles, recordDe, tableauLocal } from '../persos.js';
import { loadLeaderboard } from '../storage.js';
import { isModeOpen } from '../unlocks.js';
import { listeScores, portraitDe } from './listes.js';

/** Boutons dont un seul est enfoncé. @param {Record<string, string>} options */
function choix(titre, options, actif, surChoix, className = '') {
    const groupe = element(
        'div',
        { className: `legacy-reglage ${className}` },
        Object.entries(options).map(([id, texte]) => {
            const bouton = element('button', { type: 'button', textContent: texte });
            bouton.dataset.choix = id;
            bouton.setAttribute('aria-pressed', String(id === actif));
            bouton.addEventListener('click', () => surChoix(id));
            return bouton;
        })
    );
    groupe.setAttribute('role', 'group');
    groupe.setAttribute('aria-label', titre);
    return groupe;
}

const bloc = (titre, ...enfants) =>
    element('section', { className: 'scores-bloc' }, [
        element('h3', { textContent: titre }),
        ...enfants,
    ]);
const phrase = (textContent) => element('p', { className: 'scores-vide', textContent });

/** Le classement mondial d'un tableau, chargé à l'affichage. Absent si l'hébergement n'en a pas. */
function blocMonde(tableau, { partie, score }) {
    const statut = element('p', { className: 'scores-statut', textContent: t('Chargement…') });
    statut.setAttribute('role', 'status');
    const liste = element('ol', { className: 'scores-liste scores-monde' });
    const afficher = (lignes, monNom = lireNomEnregistre()) =>
        liste.replaceChildren(
            ...lignes.map(({ nom, score: points }) =>
                element('li', { className: nom === monNom ? 'scores-moi' : '' }, [
                    element('span', { textContent: nom }),
                    element('strong', { textContent: String(points) }),
                ])
            )
        );
    let publie = false;
    lireClassement(tableau).then(
        ({ lignes }) => {
            if (publie) return;
            afficher(lignes);
            statut.textContent = lignes.length
                ? ''
                : t('Aucun score : la première place est libre.');
        },
        (erreur) => {
            if (!publie) statut.textContent = messageErreur(erreur);
        }
    );
    const formulaire = creerFormulaire({
        partie,
        score,
        afficher,
        statut,
        avantEnvoi: () => (publie = true),
    });
    return [bloc(t('Dans le monde'), ...(formulaire ? [formulaire] : []), statut, liste)];
}

/** @typedef {{ scene: any, onglet?: 'libre' | 'defi' | 'trophees', perso: string, difficulte: string, hardcore: boolean, partie?: any, score?: number, enLigne?: boolean, retour?: () => void }} OptionsScores */

/** @param {OptionsScores} options `partie` et `score` : une partie finie, à publier */
export function ouvrirFenetreScores({
    scene,
    onglet = 'libre',
    perso,
    difficulte,
    hardcore,
    partie = null,
    score = 0,
    enLigne = classementActif(),
    retour = () => {},
}) {
    // Riffbec et Floppy partagent leur tableau : un seul portrait suffit.
    const persos = persosDisponibles().filter((id) => id !== 'floppy');
    const vue = { onglet, perso: perso === 'floppy' ? 'riffbec' : perso, difficulte, hardcore };
    const depart = { ...vue };
    const contenu = element('div', { className: 'scores' });
    /** La partie à publier n'a de sens que dans le tableau où elle a été jouée. */
    const aPublier = () =>
        Object.keys(depart).every((cle) => depart[cle] === vue[cle]) ? { partie, score } : {};

    const monde = (...args) => (enLigne ? blocMonde(...args) : []);

    const difficultes = () =>
        choix(
            t('Difficulté'),
            Object.fromEntries(
                DIFFICULTY_ORDER.map((id) => [id, GAME_CONFIG.difficultyLabels[id]])
            ),
            vue.difficulte,
            changer('difficulte')
        );

    function galerie() {
        const boutons = persos.map((id) => {
            const record = recordDe(id, vue.difficulte, vue.hardcore);
            const bouton = element('button', { type: 'button' }, [
                portraitDe(scene, id),
                element('span', { className: 'visually-hidden', textContent: nomDe(id) }),
                element('small', { textContent: record ? String(record) : '–' }),
            ]);
            bouton.dataset.choix = id;
            bouton.title = nomDe(id);
            bouton.setAttribute('aria-pressed', String(id === vue.perso));
            bouton.addEventListener('click', () => changer('perso')(id));
            return bouton;
        });
        const noeud = element('div', { className: 'scores-persos' }, boutons);
        noeud.setAttribute('role', 'group');
        noeud.setAttribute('aria-label', t('Personnage'));
        return noeud;
    }

    const PAGES = {
        libre() {
            const tableau = tableauLocal(vue.perso);
            const locaux = loadLeaderboard(vue.difficulte, vue.hardcore, tableau);
            const nom =
                vue.perso === 'riffbec' && persosDisponibles().includes('floppy')
                    ? 'Riffbec · Floppy'
                    : nomDe(vue.perso);
            return [
                ...(persos.length > 1 ? [galerie()] : []),
                difficultes(),
                ...(isHardcoreUnlocked(/** @type {any} */ ({ bestScoreAny: loadBestScoreAny() }))
                    ? [
                          choix(
                              t('Mode'),
                              { non: t('Classique'), oui: t('Hardcore') },
                              vue.hardcore ? 'oui' : 'non',
                              (id) => changer('hardcore')(id === 'oui'),
                              'deux'
                          ),
                      ]
                    : []),
                bloc(
                    t('{nom} : tes meilleures parties', { nom }),
                    locaux.length
                        ? listeScores(locaux)
                        : phrase(t('Pas encore de score dans cette difficulté.'))
                ),
                ...monde(
                    {
                        mode: vue.hardcore ? 'hardcore' : 'classique',
                        difficulte: vue.difficulte,
                        ...(estClassique(vue.perso) ? {} : { perso: vue.perso }),
                    },
                    aPublier()
                ),
            ];
        },
        defi() {
            const { goal } = getDailyChallengeSummary(vue.difficulte);
            const { totalCompletions, consecutiveDays } = loadDailyStats();
            const aujourdhui = loadDailyCompletion();
            return [
                difficultes(),
                bloc(
                    t('Toi'),
                    element('ul', { className: 'scores-faits' }, [
                        element('li', {
                            textContent: t('Objectif du jour : {n} points', { n: goal }),
                        }),
                        element('li', {
                            textContent: aujourdhui
                                ? aujourdhui.completed
                                    ? t('Réussi aujourd’hui, avec {n} points', {
                                          n: aujourdhui.score,
                                      })
                                    : t('Dernier essai du jour : {n} points', {
                                          n: aujourdhui.score,
                                      })
                                : t('Pas encore joué aujourd’hui'),
                        }),
                        element('li', {
                            textContent: t('Défis réussis : {n} · Jours de suite : {jours}', {
                                n: totalCompletions,
                                jours: consecutiveDays,
                            }),
                        }),
                    ])
                ),
                ...monde(
                    { mode: 'defi', difficulte: vue.difficulte, jour: jourLocal() },
                    aPublier()
                ),
            ];
        },
        trophees: () => [listeTrophees()],
    };
    const ONGLETS = {
        libre: t('Partie libre'),
        ...(isModeOpen('daily') ? { defi: t('Défi du jour') } : {}),
        trophees: t('Trophées'),
    };

    function changer(cle) {
        return (valeur) => {
            vue[cle] = valeur;
            afficher();
            const choisi = /** @type {HTMLElement | undefined} */ (
                [...contenu.querySelectorAll('[aria-pressed="true"]')].find(
                    (bouton) =>
                        /** @type {HTMLElement} */ (bouton).dataset.choix === String(valeur) ||
                        (cle === 'hardcore' &&
                            /** @type {HTMLElement} */ (bouton).dataset.choix ===
                                (valeur ? 'oui' : 'non'))
                )
            );
            choisi?.focus({ preventScroll: true });
        };
    }

    function afficher() {
        const page = element('div', { className: 'scores-page' }, PAGES[vue.onglet]());
        contenu.replaceChildren(
            choix(t('Scores'), ONGLETS, vue.onglet, changer('onglet'), 'scores-onglets'),
            page
        );
    }

    afficher();
    ouvrirFenetre({
        titre: t('Scores'),
        contenu: [contenu],
        actions: [{ texte: t('Fermer'), action: retour }],
        onEchap: retour,
        lire: true,
    });
}
