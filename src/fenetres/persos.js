/** Fenêtre des personnages : tous ceux qu'on a, et les apparences de Floppy. */
import { isBirdFound, HIDDEN_BIRD_SCORE } from '../hiddenBird.js';
import { loadBestHardcoreScore, loadBestScore } from '../highScores.js';
import { t } from '../i18n.js';
import { element, ouvrirFenetre } from '../legacy/commandes.js';
import { ficheDe } from '../legacy/niveaux.js';
import { buildMetaContext } from '../metaContext.js';
import { loadSelectedSkin } from '../metaStorage.js';
import {
    choisirPerso,
    estClassique,
    estDisponible,
    nomDe,
    persoChoisi,
    PERSOS,
    recordDe,
} from '../persos.js';
import { getSkinPattern } from '../skinPatterns.js';
import { getSkin, listUnlockedSkins, SKIN_IDS } from '../skins/index.js';
import { portraitApparence, portraitDe } from './listes.js';

/** Ce qui manque pour avoir ce personnage. */
function indice(perso) {
    if (perso === 'floppy') {
        const meilleur = Math.max(
            loadBestScore('normal', false),
            loadBestScore('hard', false),
            loadBestHardcoreScore()
        );
        return t('{n}/{total} points en Normal ou plus', {
            n: Math.min(meilleur, HIDDEN_BIRD_SCORE),
            total: HIDDEN_BIRD_SCORE,
        });
    }
    if (perso === 'maestro') return t('Finis l’aventure');
    return '';
}

/** Une grille de boutons, dont un seul est choisi. */
function grille(titre, boutons) {
    const noeud = element('div', { className: 'legacy-grille persos-grille' }, boutons);
    noeud.setAttribute('role', 'group');
    noeud.setAttribute('aria-label', titre);
    return noeud;
}

function carte(image, nom, detail, { choisi, bloque, action }) {
    const bouton = element('button', { type: 'button', disabled: bloque }, [
        image,
        element('span', { textContent: nom }),
        element('small', { textContent: detail }),
    ]);
    bouton.setAttribute('aria-pressed', String(choisi));
    bouton.addEventListener('click', action);
    return bouton;
}

/** @param {{ scene: any, onChoix: () => void }} options */
export function ouvrirFenetrePersos({ scene, onChoix }) {
    const { difficulty, hardcoreMode } = scene;
    const contenu = element('div', {});
    const choisir = (perso, apparence) => {
        choisirPerso(scene, perso, apparence);
        onChoix();
        afficher(true);
    };

    const cartePerso = (perso) => {
        const ouvert = estDisponible(perso);
        const record = ouvert ? recordDe(perso, difficulty, hardcoreMode) : 0;
        return carte(
            portraitDe(scene, perso),
            ouvert || perso !== 'floppy' ? nomDe(perso) : '???',
            ouvert ? (record ? `★ ${record}` : '') : indice(perso),
            {
                choisi: persoChoisi() === perso,
                bloque: !ouvert,
                action: () => choisir(perso),
            }
        );
    };

    function apparences() {
        if (!isBirdFound() || persoChoisi() !== 'floppy') return [];
        const ouvertes = new Set(listUnlockedSkins(buildMetaContext(scene)));
        const choisie = loadSelectedSkin();
        return [
            element('h3', { textContent: t('Les apparences de Floppy') }),
            grille(
                t('Les apparences de Floppy'),
                SKIN_IDS.map((id) => {
                    const { label, hint } = getSkin(id);
                    return carte(
                        portraitApparence(scene, id),
                        label,
                        ouvertes.has(id) ? getSkinPattern(id).tagline : hint,
                        {
                            choisi: id === choisie,
                            bloque: !ouvertes.has(id),
                            action: () => choisir('floppy', id),
                        }
                    );
                })
            ),
        ];
    }

    function presentation() {
        const perso = persoChoisi();
        const decor = estClassique(perso)
            ? t('Entre les amplis, avec les règles d’origine')
            : ficheDe(perso).lieu;
        return `${nomDe(perso)} · ${decor}`;
    }

    /** @param {boolean} [garder] le clavier reste sur la carte choisie */
    function afficher(garder = false) {
        contenu.replaceChildren(
            element('p', { className: 'persos-detail', textContent: presentation() }),
            grille(t('Personnages'), PERSOS.map(cartePerso)),
            ...(PERSOS.every(estDisponible)
                ? []
                : [
                      element('p', {
                          className: 'persos-detail',
                          textContent: t(
                              'Réussis le premier niveau d’un personnage dans l’aventure pour l’avoir ici.'
                          ),
                      }),
                  ]),
            ...apparences()
        );
        contenu.firstElementChild?.setAttribute('role', 'status');
        const actif = /** @type {HTMLElement[]} */ ([
            ...contenu.querySelectorAll('[aria-pressed="true"]'),
        ]).at(garder ? -1 : 0);
        if (garder) actif?.focus({ preventScroll: true });
        return actif ?? null;
    }

    const depart = afficher();
    ouvrirFenetre({
        titre: t('Personnages'),
        contenu: [contenu],
        actions: [{ texte: t('Valider'), action: () => {} }],
        onEchap: () => {},
        depart,
        lire: true,
    });
}
