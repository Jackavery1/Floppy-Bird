/** Choix du monde, puis de l'épreuve. */
import { prechargerMusique } from '../audio.js';
import { t } from '../i18n.js';
import { pisteDe } from './ambianceSonore.js';
import { choisirFilm } from './cinematheque.js';
import { element, ouvrirFenetre } from './commandes.js';
import { montrerSauvegarde, montrerTrophees } from './extras.js';
import {
    compter,
    dessinEtoiles,
    ETOILES,
    etoilesDe,
    etoilesDuMonde,
    notesDe,
    objectifs,
    POUR_LE_RAPPEL,
    rappelOuvert,
    TOTAL,
    totalEtoiles,
} from './etoiles.js';
import { EPREUVES, estOuvert, ficheDe, MONDES } from './niveaux.js';
import { proposerAventures } from './nouvelleAventure.js';
import { dejaFaites, marquerAide } from './progression.js';
import { DATES } from './tournee.js';
import { NOTES } from './paroles.js';
import { VOLS } from './vols.js';

const REGLAGES = { easy: t('Facile'), normal: t('Normal'), hard: t('Difficile') };

/** Ce que chaque bouton du choix déclenche. @param {any} scene @returns {Suites} */
export function creerSuites(scene) {
    return {
        jouer: (index) => scene.entrer(index),
        revoir: (film) => scene.lancerFilm(film, () => scene.choisir()),
        apprendre: () => scene.apprendre(),
        regler: (difficulte) => {
            scene.difficulte = difficulte;
            scene.onDifficulte(difficulte);
            scene.choisir();
        },
        aide: () => scene.aide,
        aider: (aide) => {
            scene.aide = aide;
            marquerAide(aide);
        },
        partirEnTournee: () => scene.partirEnTournee(),
        difficulte: scene.difficulte,
        quitter: () => scene.onQuitter(),
        repartir: () => scene.repartir(),
    };
}

/** Difficulté de l'aventure : plus ou moins de cœurs, de place et de vitesse. */
function reglage({ difficulte, regler }) {
    const boutons = Object.entries(REGLAGES).map(([cle, texte]) => {
        const bouton = element('button', { type: 'button', textContent: texte });
        bouton.setAttribute('aria-pressed', String(cle === difficulte));
        bouton.addEventListener('click', () => cle !== difficulte && regler(cle));
        return bouton;
    });
    const groupe = element('div', { className: 'legacy-reglage' }, boutons);
    groupe.setAttribute('role', 'group');
    groupe.setAttribute('aria-label', t('Difficulté'));
    return groupe;
}

/** Pour profiter de l'histoire sans craindre les chocs. */
function caseAide({ aide, aider }) {
    const coche = element('input', { type: 'checkbox', checked: aide() });
    coche.addEventListener('change', () => aider(coche.checked));
    return element('label', { className: 'legacy-aide' }, [coche, t('Cœurs infinis')]);
}

const epreuvesDe = (monde) =>
    EPREUVES.map((niveau, index) => ({ niveau, index })).filter(({ niveau }) =>
        monde === 'final' ? niveau.relais : niveau.monde === monde && !niveau.relais
    );

/** Copie le dessin d'un personnage dans la page. @param {any} scene @param {string} cle */
function portrait(scene, cle) {
    const source = scene.textures.get(cle).getSourceImage();
    const toile = /** @type {HTMLCanvasElement} */ (
        element('canvas', { width: source.width, height: source.height })
    );
    toile.getContext('2d').drawImage(source, 0, 0);
    toile.setAttribute('aria-hidden', 'true');
    return toile;
}

/** Étoiles et notes déjà gagnées, sous le nom de l'épreuve. */
function detailDe(progression, niveau) {
    const masque = etoilesDe(progression, niveau);
    const prises = progression.notes[niveau.id];
    const notes = prises ? t('{n}/{total} notes', { n: prises, total: notesDe(niveau) }) : '';
    const manque = objectifs(niveau).find((_, i) => dessinEtoiles(masque)[i] === '☆');
    return [
        element('small', { textContent: dessinEtoiles(masque), ariaHidden: 'true' }),
        element('span', {
            className: 'visually-hidden',
            textContent: t(' · étoiles : {n}/{total}', { n: compter(masque), total: ETOILES }),
        }),
        // Ce qu'il reste à tenter, sinon le record de notes.
        element('small', { className: 'legacy-manque', textContent: manque ?? notes }),
    ];
}

/**
 * @typedef {{ jouer: (index: number) => void, revoir: (film: string) => void, aide: () => boolean, aider: (aide: boolean) => void, partirEnTournee: () => void, apprendre: () => void, regler: (difficulte: string) => void, difficulte: string, quitter: () => void, repartir: () => void }} Suites
 * @param {any} scene @param {ReturnType<typeof import('./progression.js').lireProgression>} progression
 * @param {Suites} suites
 */
export function choisirMonde(scene, progression, suites) {
    const { gagnes, passees } = progression;
    const reussies = [...gagnes, ...passees];
    let fenetre = null;
    let suivant = null;
    const carte = (monde, nom, cle) => {
        const epreuves = epreuvesDe(monde);
        const rappel = monde === 'maestro';
        const ouvert = rappel ? rappelOuvert(progression) : estOuvert(epreuves[0].index, reussies);
        const compte = ouvert
            ? `★ ${etoilesDuMonde(progression, epreuves)}/${epreuves.length * ETOILES}`
            : rappel
              ? t('Le rappel · ★ {n}/{total}', {
                    n: totalEtoiles(progression),
                    total: POUR_LE_RAPPEL,
                })
              : '';
        const bouton = element('button', { type: 'button', disabled: !ouvert }, [
            portrait(scene, cle),
            element('span', { textContent: ouvert ? nom : '???' }),
            element('small', { textContent: compte }),
        ]);
        if (!ouvert && !rappel) bouton.setAttribute('aria-label', t('Monde verrouillé'));
        else if (!suivant && epreuves.some(({ niveau }) => !reussies.includes(niveau.id)))
            suivant = bouton;
        if (monde === 'final' || rappel) bouton.className = 'large';
        bouton.addEventListener('click', () =>
            fenetre.fermerPuis(() => choisirEpreuve(scene, monde, progression, suites))()
        );
        return bouton;
    };
    const grille = element('div', { className: 'legacy-grille' }, [
        ...Object.entries(MONDES).map(([monde, { nom }]) => carte(monde, nom, `lg-${monde}`)),
        carte('final', t('Le Silence'), 'lg-regard'),
        ...(gagnes.includes('final') ? [carte('maestro', 'Maestro', 'lg-maestro-vol')] : []),
    ]);
    const total = element('p', {
        className: 'legacy-total',
        textContent: t('★ {n} étoiles sur {total}', {
            n: totalEtoiles(progression),
            total: TOTAL,
        }),
    });
    fenetre = ouvrirFenetre({
        titre: 'MAESTRO LEGACY',
        contenu: [reglage(suites), caseAide(suites), total, grille],
        actions: [
            ...(dejaFaites(progression).includes('final')
                ? [
                      {
                          texte: progression.tournee
                              ? t('La tournée des boss · record {n}/{total}', {
                                    n: progression.tournee.boss,
                                    total: DATES.length,
                                })
                              : t('La tournée des boss'),
                          action: suites.partirEnTournee,
                      },
                  ]
                : []),
            { texte: t('Menu'), action: suites.quitter },
            {
                texte: t('Revoir les films'),
                action: () => choisirFilm(progression, suites, () => scene.choisir()),
            },
            { texte: t('Trophées'), action: () => montrerTrophees(() => scene.choisir()) },
            { texte: t('Refaire le tutoriel'), action: suites.apprendre },
            ...proposerAventures(progression, suites, () => scene.choisir()),
            { texte: t('Sauvegarde'), action: () => montrerSauvegarde(() => scene.choisir()) },
        ],
        onEchap: suites.quitter,
        depart: suivant ?? grille.querySelector('button'),
    });
}

/** @param {any} scene @param {string} monde @param {any} progression @param {Suites} suites */
export function choisirEpreuve(scene, monde, progression, suites) {
    prechargerMusique(pisteDe(epreuvesDe(monde)[0].niveau).piste);
    const { gagnes, passees } = progression;
    const reussies = [...gagnes, ...passees];
    const final = monde === 'final';
    const { nom, role, lieu, vol, dessin } = ficheDe(final ? 'riffbec' : monde);
    const note = NOTES[final && gagnes.includes('final') ? 'apaise' : monde];
    const retour = () => choisirMonde(scene, progression, suites);
    const actions = epreuvesDe(monde).map(({ niveau, index }) => ({
        texte: niveau.titre,
        detail: reussies.includes(niveau.id) ? detailDe(progression, niveau) : [],
        action: () => suites.jouer(index),
        bloque: niveau.monde !== 'maestro' && !estOuvert(index, reussies),
        faite: reussies.includes(niveau.id),
    }));
    actions.push({ texte: t('Retour'), action: retour, bloque: false, faite: true, detail: [] });
    ouvrirFenetre({
        titre: final ? t('Le Silence') : nom,
        contenu: [
            element('div', { className: 'legacy-portrait' }, [
                portrait(scene, final ? 'lg-regard' : `lg-${dessin ?? monde}`),
            ]),
            ...(note ? [element('p', { className: 'legacy-clin', textContent: note })] : []),
            element('p', {
                textContent: final
                    ? t('Les douze se relaient : chaque note passe la main au suivant.')
                    : `${lieu} · ${role}. ${VOLS[vol].consigne}.`,
            }),
        ],
        actions,
        onEchap: retour,
    });
}
