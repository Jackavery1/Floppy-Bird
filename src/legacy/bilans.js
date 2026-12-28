/** Ce qui suit une épreuve : fenêtres de réussite, d'échec, de tournée, et modes ouverts. */
import { ACHIEVEMENTS } from '../achievements.js';
import { t } from '../i18n.js';
import { unlockAchievement } from '../metaStorage.js';
import { garderLaPartie } from '../sauvegarde.js';
import { announceAccessibility } from '../ui/a11y/uiDomAccessibilityControls.js';
import { CINEMATIQUES } from './cinematiques.js';
import { element, ouvrirFenetre } from './commandes.js';
import { dessinEtoiles, gagner, objectifs, totalEtoiles } from './etoiles.js';
import { ANNONCES } from './paroles.js';
import {
    lireProgression,
    marquerAide,
    marquerGagne,
    marquerPassee,
    marquerTournee,
    resumeAventure,
} from './progression.js';
import { creerPartie } from './logique.js';
import { NIVEAUX } from './niveaux.js';
import { DATES, duree, preparer, terminerDate } from './tournee.js';
import { VOLS } from './vols.js';

/** Personne ne reste bloqué par une façon de voler qui ne lui convient pas. */
const ECHECS_AVANT_PASSE = 4;
/** Avant de passer, on propose de continuer sans risque. */
const ECHECS_AVANT_AIDE = 2;

const texte = (contenu) => element('p', { textContent: contenu });

/** Trophées d'aventure gagnés à l'instant, une ligne chacun. */
function nouveauxTrophees() {
    const etoiles = totalEtoiles(lireProgression());
    const ctx = { adventure: { ...resumeAventure(), etoiles } };
    return ACHIEVEMENTS.filter(
        ({ id, timing, check }) => timing === 'adventure' && check(ctx) && unlockAchievement(id)
    ).map(({ title }) => texte(t('★ Trophée : {titre}', { titre: title })));
}

/** Vers le monde suivant, après avoir annoncé le mode que cette épreuve vient d'ouvrir. */
export function poursuivre(scene, id, trophees = []) {
    const suite = () => scene.choisir(scene.mondeSuivant);
    const annonce = ANNONCES[id];
    if (!annonce && !trophees.length) {
        suite();
        return;
    }
    const versMenu = { texte: t('Y aller maintenant'), action: () => scene.onQuitter('endless') };
    scene.choisir();
    ouvrirFenetre({
        titre: annonce ? t('Nouveau !') : t('Bravo !'),
        contenu: [...(annonce ? [texte(annonce)] : []), ...trophees],
        actions: [
            { texte: t('Continuer l’histoire'), action: suite },
            ...(annonce && scene.mondeSuivant ? [versMenu] : []),
        ],
        onEchap: suite,
    });
}

function montrerEchec(scene, { id, type }, actions) {
    scene.echecs[id] = (scene.echecs[id] ?? 0) + 1;
    if (scene.echecs[id] >= ECHECS_AVANT_AIDE && !lireProgression().aide) {
        const aider = () => {
            marquerAide(true);
            actions[0].action();
        };
        actions.push({ texte: t('Rejouer avec les cœurs infinis'), action: aider });
    }
    if (scene.echecs[id] >= ECHECS_AVANT_PASSE && scene.mondeSuivant) {
        const passer = () => {
            marquerPassee(id);
            // On passe le combat, pas l'histoire.
            if (type === 'boss') scene.lancerFilm(id, () => poursuivre(scene, id));
            else poursuivre(scene, id);
        };
        actions.push({ texte: t('Passer cette épreuve'), action: passer });
    }
    ouvrirFenetre({
        titre: t('Raté !'),
        contenu: [texte(VOLS[scene.partie.vol].consigne)],
        actions,
        onEchap: actions[1].action,
    });
}

/** Boss suivant de la tournée, avec les cœurs qui restent. @param {any} scene */
export function jouerDate(scene) {
    scene.index = DATES[scene.tournee.date];
    const niveau = NIVEAUX[scene.index];
    const partie = creerPartie(niveau, scene.difficulte);
    preparer(scene.tournee, partie);
    scene.enchainer([`duel-${niveau.id}`], () => {
        scene.demarrer(partie);
        announceAccessibility(`${niveau.titre}. ${VOLS[partie.vol].consigne}`);
    });
}

/** Boss suivant de la tournée, ou son résultat. */
export function bilanTournee(scene) {
    const resultat = terminerDate(scene.tournee, scene.partie);
    if (!resultat) {
        jouerDate(scene);
        return;
    }
    scene.tournee = null;
    // Avec les cœurs infinis, la tournée se joue pour le plaisir.
    const record = !lireProgression().aide && marquerTournee(resultat);
    const revenir = () => scene.choisir();
    ouvrirFenetre({
        titre: resultat.boss === DATES.length ? t('Tournée triomphale !') : t('Fin de la tournée'),
        contenu: [
            texte(
                t('{n} boss sur {total}, en {temps}', {
                    n: resultat.boss,
                    total: DATES.length,
                    temps: duree(resultat.pas),
                })
            ),
            ...(record ? [texte(t('Nouveau record !'))] : []),
            ...nouveauxTrophees(),
        ],
        actions: [
            { texte: t('Rejouer'), action: () => scene.partirEnTournee() },
            { texte: t('Choisir une épreuve'), action: revenir },
        ],
        onEchap: revenir,
    });
}

/** Les trois étoiles, une ligne chacune : on voit ce qu'il reste à tenter. */
function lignesEtoiles(niveau, masque) {
    const etoiles = [...dessinEtoiles(masque)];
    return element(
        'ul',
        { className: 'legacy-etoiles' },
        objectifs(niveau).map((objectif, i) => {
            const gagnee = etoiles[i] === '★';
            const ligne = element('li', { className: gagnee ? 'gagnee' : '' }, [
                element('span', { textContent: etoiles[i], ariaHidden: 'true' }),
                objectif,
            ]);
            if (!gagnee)
                ligne.append(
                    element('span', {
                        className: 'visually-hidden',
                        textContent: t('(pas encore)'),
                    })
                );
            return ligne;
        })
    );
}

/** @param {any} scene */
export function montrerBilan(scene) {
    const { fini, notesPrises, notes, niveau } = scene.partie;
    const monde = niveau.relais ? 'final' : niveau.monde;
    const choisir = { texte: t('Choisir une épreuve'), action: () => scene.choisir(monde) };
    const rejouer = { texte: t('Rejouer'), action: () => scene.jouer(scene.index) };
    if (fini === 'perdu') {
        montrerEchec(scene, niveau, [rejouer, choisir]);
        return;
    }
    const { gagnes, aide } = lireProgression();
    const premiereFois = !gagnes.includes(niveau.id);
    const masque = gagner(scene.partie, aide);
    marquerGagne(niveau.id, notes.length ? notesPrises : 0, masque);
    garderLaPartie();
    const trophees = nouveauxTrophees();
    const etoiles = lignesEtoiles(niveau, masque);
    // Une victoire qui raconte quelque chose : son film vient juste après.
    const film = niveau.relais ? 'final' : niveau.id;
    if (premiereFois && CINEMATIQUES[film]) {
        const raconter = () => {
            if (niveau.type === 'boss')
                scene.lancerFilm(film, () => poursuivre(scene, niveau.id, trophees));
            else scene.lancerFilm(film, () => scene.choisir());
        };
        ouvrirFenetre({
            titre: niveau.type === 'boss' ? t('Vaincu !') : t('Réussi !'),
            contenu: [etoiles],
            actions: [{ texte: t('Voir la suite'), action: raconter }],
            onEchap: raconter,
        });
        return;
    }
    const suite =
        scene.mondeSuivant === monde
            ? [{ texte: t('Épreuve suivante'), action: () => scene.entrer(scene.index + 1) }]
            : [];
    const bilan = t('Notes attrapées : {prises} sur {total}', {
        prises: notesPrises,
        total: notes.length,
    });
    ouvrirFenetre({
        titre: t('Réussi !'),
        contenu: [etoiles, ...(notes.length ? [texte(bilan)] : []), ...trophees],
        actions: [...suite, choisir, rejouer],
        onEchap: choisir.action,
    });
}
