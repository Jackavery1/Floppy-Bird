/** Choix du monde, puis de l'épreuve. */
import { t } from '../i18n.js';
import { element, ouvrirFenetre } from './commandes.js';
import { estOuvert, MONDES, NIVEAUX } from './niveaux.js';
import { creerPartie } from './logique.js';
import { VOLS } from './vols.js';

const REGLAGES = { easy: t('Facile'), normal: t('Normal'), hard: t('Difficile') };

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
 * @typedef {{ jouer: (index: number) => void, revoir: (film: string) => void, apprendre: () => void, regler: (difficulte: string) => void, difficulte: string, quitter: () => void }} Suites
 * @param {any} scene @param {ReturnType<typeof import('./progression.js').lireProgression>} progression
 * @param {Suites} suites @param {boolean} libre tout est ouvert, pour essayer
 */
export function choisirMonde(scene, progression, suites, libre) {
    const { gagnes, passees } = progression;
    const reussies = [...gagnes, ...passees];
    let fenetre = null;
    let suivant = null;
    const carte = (monde, nom, cle) => {
        const epreuves = epreuvesDe(monde);
        const ouvert = libre || estOuvert(epreuves[0].index, reussies);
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
            fenetre.fermerPuis(() => choisirEpreuve(scene, monde, progression, suites, libre))()
        );
        return bouton;
    };
    const grille = element('div', { className: 'legacy-grille' }, [
        ...Object.entries(MONDES).map(([monde, { nom }]) => carte(monde, nom, `lg-${monde}`)),
        carte('final', t('Le Silence'), 'lg-regard'),
    ]);
    fenetre = ouvrirFenetre({
        titre: 'LEGACY',
        contenu: [reglage(suites), grille],
        actions: [
            { texte: t('Menu'), action: suites.quitter },
            { texte: t('Revoir le film'), action: () => suites.revoir('ouverture') },
            { texte: t('Refaire le tutoriel'), action: suites.apprendre },
        ],
        onEchap: suites.quitter,
    });
    (suivant ?? grille.querySelector('button')).focus();
}

/** @param {any} scene @param {string} monde @param {any} progression @param {Suites} suites @param {boolean} libre */
export function choisirEpreuve(scene, monde, progression, suites, libre) {
    const { gagnes, passees, notes } = progression;
    const reussies = [...gagnes, ...passees];
    const final = monde === 'final';
    const { nom, role, lieu, vol } = MONDES[final ? 'riffbec' : monde];
    const retour = () => choisirMonde(scene, progression, suites, libre);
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
        bloque: !libre && !estOuvert(index, reussies),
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
