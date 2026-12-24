/** Choix du monde, puis de l'épreuve. */
import { t } from '../i18n.js';
import { element, ouvrirFenetre } from './commandes.js';
import { estOuvert, MONDES, NIVEAUX } from './niveaux.js';
import { creerPartie } from './logique.js';
import { marquerAide } from './progression.js';
import { DATES } from './tournee.js';
import { BIOS } from './paroles.js';
import { VOLS } from './vols.js';

const REGLAGES = { easy: t('Facile'), normal: t('Normal'), hard: t('Difficile') };

/** Ce que chaque bouton du choix déclenche. @param {any} scene @returns {Suites} */
export function creerSuites(scene) {
    return {
        jouer: (index) => scene.jouer(index),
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

/** Nombre de notes à attraper dans une épreuve. */
const notesDe = (niveau) => creerPartie(niveau).notes.length;

const epreuvesDe = (monde) =>
    NIVEAUX.map((niveau, index) => ({ niveau, index })).filter(({ niveau }) =>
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

/**
 * @typedef {{ jouer: (index: number) => void, revoir: (film: string) => void, aide: () => boolean, aider: (aide: boolean) => void, partirEnTournee: () => void, apprendre: () => void, regler: (difficulte: string) => void, difficulte: string, quitter: () => void }} Suites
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
        const ouvert = estOuvert(epreuves[0].index, reussies);
        const etoiles = epreuves.filter(({ niveau }) => gagnes.includes(niveau.id)).length;
        const bouton = element('button', { type: 'button', disabled: !ouvert }, [
            portrait(scene, cle),
            element('span', { textContent: ouvert ? nom : '???' }),
            element('small', { textContent: ouvert ? `★ ${etoiles}/${epreuves.length}` : '' }),
        ]);
        if (!ouvert) bouton.setAttribute('aria-label', t('Monde verrouillé'));
        else if (!suivant && epreuves.some(({ niveau }) => !reussies.includes(niveau.id)))
            suivant = bouton;
        bouton.addEventListener('click', () =>
            fenetre.fermerPuis(() => choisirEpreuve(scene, monde, progression, suites))()
        );
        return bouton;
    };
    const grille = element('div', { className: 'legacy-grille' }, [
        ...Object.entries(MONDES).map(([monde, { nom }]) => carte(monde, nom, `lg-${monde}`)),
        carte('final', t('Le Silence'), 'lg-regard'),
    ]);
    fenetre = ouvrirFenetre({
        titre: 'LEGACY',
        contenu: [reglage(suites), caseAide(suites), grille],
        actions: [
            ...(gagnes.includes('final')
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
            { texte: t('Revoir le film'), action: () => suites.revoir('ouverture') },
            { texte: t('Refaire le tutoriel'), action: suites.apprendre },
        ],
        onEchap: suites.quitter,
    });
    (suivant ?? grille.querySelector('button')).focus();
}

/** @param {any} scene @param {string} monde @param {any} progression @param {Suites} suites */
export function choisirEpreuve(scene, monde, progression, suites) {
    const { gagnes, passees, notes } = progression;
    const reussies = [...gagnes, ...passees];
    const final = monde === 'final';
    const { nom, role, lieu, vol } = MONDES[final ? 'riffbec' : monde];
    const retour = () => choisirMonde(scene, progression, suites);
    const actions = epreuvesDe(monde).map(({ niveau, index }) => ({
        texte: [
            gagnes.includes(niveau.id) ? '★' : '',
            niveau.titre,
            notes[niveau.id]
                ? `· ${t('{n}/{total} notes', { n: notes[niveau.id], total: notesDe(niveau) })}`
                : '',
        ]
            .filter(Boolean)
            .join(' '),
        action: () => suites.jouer(index),
        bloque: !estOuvert(index, reussies),
        faite: reussies.includes(niveau.id),
    }));
    const film = final ? 'final' : `${monde}-boss`;
    if (gagnes.includes(film))
        actions.push({ texte: t('Revoir la scène'), action: () => suites.revoir(film) });
    actions.push({ texte: t('Retour'), action: retour });
    ouvrirFenetre({
        titre: final ? t('Le Silence') : nom,
        contenu: [
            element('div', { className: 'legacy-portrait' }, [
                portrait(scene, final ? 'lg-regard' : `lg-${monde}`),
            ]),
            element('p', { className: 'legacy-clin', textContent: BIOS[monde] }),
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
