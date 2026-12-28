/** La fin d'une partie libre avec un personnage de l'aventure : score, record, et la suite. */
import { ACHIEVEMENTS } from '../achievements.js';
import { classementActif, ouvrirPartieLibre } from '../classement/service.js';
import { isDevUsed } from '../devMode.js';
import { listeScores } from '../fenetres/listes.js';
import { isBirdFound } from '../hiddenBird.js';
import { loadHighScore, saveHighScore } from '../highScores.js';
import { t } from '../i18n.js';
import { unlockAchievement } from '../metaStorage.js';
import { nomDe, tableauLocal } from '../persos.js';
import { garderLaPartie } from '../sauvegarde.js';
import { saveToLeaderboard } from '../storage.js';
import { announceAccessibility } from '../ui/a11y/uiDomAccessibilityControls.js';
import { element, ouvrirFenetre } from './commandes.js';
import { niveauLibre } from './infini.js';
import { creerPartieLibre } from './logique.js';
import { VOLS } from './vols.js';

const texte = (contenu, className = '') => element('p', { textContent: contenu, className });

/** Partie sans fin : jamais deux fois le même parcours. @param {any} scene */
export function partirLibre(scene) {
    const { libre, difficulte, hardcore } = scene;
    const graine = Math.floor(Math.random() * 2 ** 31);
    scene.demarrer(creerPartieLibre(niveauLibre(libre), difficulte, graine, hardcore));
    scene.enLigne = ouvrirPartieLibre(scene);
    announceAccessibility(`${nomDe(libre)}. ${VOLS[scene.partie.vol].consigne}`);
}

/** On se prépare, puis on se lance : rien ne bouge avant le premier geste. @param {any} scene */
export function attendLePremierGeste({ partie, commandes, fleches }) {
    if (!partie.infini || partie.temps > 0) return false;
    return !(commandes.appui || commandes.tenu || fleches.UP.isDown || fleches.DOWN.isDown);
}

/** Enregistre la partie. @returns {{ record: number, nouveau: boolean, entries: any[], highlightId: string | null }} */
function enregistrer({ libre, difficulte, hardcore }, score) {
    const tableau = tableauLocal(libre);
    const avant = loadHighScore(difficulte, hardcore, tableau);
    const record = saveHighScore(score, difficulte, avant, hardcore, tableau);
    return {
        record,
        nouveau: score > avant,
        ...saveToLeaderboard(score, difficulte, hardcore, tableau),
    };
}

/** Les trophées de score se gagnent avec n'importe quel personnage. */
const trophees = (score, hardcore) =>
    ACHIEVEMENTS.filter(
        ({ id, timing, check }) =>
            !timing && check(/** @type {any} */ ({ score, hardcore })) && unlockAchievement(id)
    ).map(({ title }) => texte(t('★ Trophée : {titre}', { titre: title })));

/** @param {any} scene */
export function bilanLibre(scene) {
    const { score } = scene.partie;
    const { libre, hardcore, difficulte, enLigne } = scene;
    const compte = scene.ralenti === 1 && !isDevUsed();
    const connu = isBirdFound();
    const bilan = compte ? enregistrer(scene, score) : null;
    if (bilan) garderLaPartie();
    const actions = [
        { texte: t('Rejouer'), action: () => partirLibre(scene) },
        { texte: t('Changer de personnage'), action: () => scene.onQuitter('endless') },
    ];
    const voirScores = async (options = {}) => {
        const { ouvrirFenetreScores } = await import('../fenetres/scores.js');
        ouvrirFenetreScores({
            scene,
            perso: libre,
            difficulte,
            hardcore,
            retour: () => fenetre(false),
            ...options,
        });
    };
    /** @param {boolean} premiere les bonnes nouvelles ne se disent qu'une fois */
    function fenetre(premiere) {
        const publiable = enLigne && !enLigne.publiee && score > 0;
        ouvrirFenetre({
            titre: premiere && bilan?.nouveau ? t('Nouveau record !') : t('Partie terminée'),
            contenu: [
                texte(String(score), 'legacy-score'),
                texte(
                    bilan
                        ? t('{nom} · record {n}', { nom: nomDe(libre), n: bilan.record })
                        : t('Entraînement : le score n’est pas enregistré.')
                ),
                ...(bilan?.entries.length ? [listeScores(bilan.entries, bilan.highlightId)] : []),
                ...(premiere && bilan ? trophees(score, hardcore) : []),
                ...(premiere && !connu && isBirdFound()
                    ? [texte(t('Floppy rejoint les personnages de la partie libre.'))]
                    : []),
            ],
            actions: [
                ...actions,
                publiable && classementActif()
                    ? {
                          texte: t('Publier mon score'),
                          action: () => voirScores({ partie: enLigne, score }),
                      }
                    : { texte: t('Scores'), action: () => voirScores() },
            ],
            onEchap: actions[1].action,
        });
    }
    fenetre(true);
}
