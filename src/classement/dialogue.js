/** Fenêtre du classement mondial : consultation et publication, en HTML par-dessus le jeu. */
import { DIFFICULTY_ORDER, GAME_CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { STORAGE_KEYS } from '../storageKeys.js';
import { jourLocal, lireClassement, publier } from './service.js';

const NOM_MAX = 12;
const MODES = Object.freeze({
    defi: t('Défi du jour'),
    classique: t('Classique'),
    hardcore: t('Hardcore'),
});

const MESSAGES = {
    nom: t('Pseudo refusé : 2 à 12 lettres ou chiffres.'),
    'hors-ligne': t('Partie commencée hors ligne : score non publiable.'),
    expire: t('Partie trop ancienne : score non publiable.'),
    'deja-publie': t('Score déjà publié.'),
    'trop-vite': t('Trop de demandes : réessaie dans une minute.'),
};
const messageErreur = (erreur) =>
    MESSAGES[erreur.message] ?? t('Classement indisponible pour le moment.');

function lireNomEnregistre() {
    try {
        return localStorage.getItem(STORAGE_KEYS.playerName) ?? '';
    } catch {
        return '';
    }
}

function enregistrerNom(nom) {
    try {
        localStorage.setItem(STORAGE_KEYS.playerName, nom);
    } catch {
        /* le pseudo sera redemandé */
    }
}

/** @param {string} balise @param {Record<string, any>} [proprietes] @param {(Node | string)[]} [enfants] */
function creer(balise, proprietes = {}, enfants = []) {
    const element = Object.assign(document.createElement(balise), proprietes);
    element.append(...enfants);
    return element;
}

/** Groupe de choix exclusifs. */
function creerChoix(titre, options, actif, surChoix) {
    const groupe = creer('div', { className: 'classement-choix' });
    groupe.setAttribute('role', 'group');
    groupe.setAttribute('aria-label', titre);
    const boutons = Object.entries(options).map(([id, texte]) => {
        const bouton = creer('button', { type: 'button', textContent: texte });
        bouton.setAttribute('aria-pressed', String(id === actif));
        bouton.addEventListener('click', () => {
            for (const autre of boutons)
                autre.setAttribute('aria-pressed', String(autre === bouton));
            surChoix(id);
        });
        return bouton;
    });
    groupe.append(...boutons);
    return groupe;
}

/**
 * @param {{ mode?: string, difficulte?: string, partie?: any, score?: number }} [options]
 * `partie` et `score` : une manche terminée, à publier.
 */
export function ouvrirClassement({
    mode = 'defi',
    difficulte = 'normal',
    partie = null,
    score = 0,
} = {}) {
    if (document.getElementById('classement')) return;
    const choix = { mode, difficulte };
    let demande = 0;

    const statut = creer('p', { className: 'classement-statut' });
    statut.setAttribute('role', 'status');
    const liste = creer('ol', { className: 'classement-liste' });
    const dialogue = creer('dialog', { id: 'classement', className: 'classement' });
    dialogue.setAttribute('aria-labelledby', 'classement-titre');

    const afficher = (lignes, monNom = lireNomEnregistre()) => {
        liste.replaceChildren(
            ...lignes.map((ligne) => {
                const element = creer('li', {}, [
                    creer('span', { textContent: ligne.nom }),
                    creer('strong', { textContent: String(ligne.score) }),
                ]);
                if (ligne.nom === monNom) element.className = 'classement-moi';
                return element;
            })
        );
    };

    const charger = async () => {
        const numero = ++demande;
        statut.textContent = t('Chargement…');
        liste.replaceChildren();
        const tableau = { ...choix };
        if (tableau.mode === 'defi') tableau.jour = jourLocal();
        try {
            const { lignes } = await lireClassement(tableau);
            if (numero !== demande) return;
            afficher(lignes);
            statut.textContent = lignes.length
                ? ''
                : t('Aucun score : la première place est libre.');
        } catch (erreur) {
            if (numero === demande) statut.textContent = messageErreur(erreur);
        }
    };

    const choisir = (cle) => (valeur) => {
        choix[cle] = valeur;
        charger();
    };

    const formulaire = creerFormulaire({
        partie,
        score,
        afficher,
        statut,
        avantEnvoi: () => ++demande,
    });
    const fermer = creer('button', {
        type: 'button',
        className: 'classement-fermer',
        textContent: t('Fermer'),
    });
    fermer.addEventListener('click', () => dialogue.close());

    dialogue.append(
        creer('h2', { id: 'classement-titre', textContent: t('Classement mondial') }),
        ...(formulaire ? [formulaire] : []),
        creerChoix(t('Mode'), MODES, mode, choisir('mode')),
        creerChoix(
            t('Difficulté'),
            Object.fromEntries(
                DIFFICULTY_ORDER.map((id) => [id, GAME_CONFIG.difficultyLabels[id]])
            ),
            difficulte,
            choisir('difficulte')
        ),
        statut,
        liste,
        fermer
    );
    // Phaser écoute le clavier sur `window` : une lettre du pseudo ne doit pas lancer le jeu.
    for (const type of ['keydown', 'keyup'])
        dialogue.addEventListener(type, (event) => event.stopPropagation());
    dialogue.addEventListener('close', () => dialogue.remove());
    document.body.append(dialogue);
    dialogue.showModal();
    charger();
}

function creerFormulaire({ partie, score, afficher, statut, avantEnvoi }) {
    if (!partie || partie.publiee || score < 1) return null;
    const champ = creer('input', {
        id: 'classement-nom',
        maxLength: NOM_MAX,
        minLength: 2,
        required: true,
        autocomplete: 'nickname',
        value: lireNomEnregistre(),
    });
    const envoyer = creer('button', { textContent: t('Publier') });
    const formulaire = creer('form', { className: 'classement-publier' }, [
        creer('label', {
            htmlFor: champ.id,
            textContent: t('Ton score : {score}. Ton pseudo, visible par tous :', { score }),
        }),
        champ,
        envoyer,
    ]);
    formulaire.addEventListener('submit', async (event) => {
        event.preventDefault();
        envoyer.disabled = true;
        avantEnvoi();
        statut.textContent = t('Envoi…');
        try {
            const { nom, lignes, rang } = await publier(partie, score, champ.value);
            enregistrerNom(nom);
            afficher(lignes, nom);
            statut.textContent = rang
                ? t('Publié ! Tu es à la place {rang}.', { rang })
                : t('Publié, mais hors des 100 premiers.');
            formulaire.remove();
        } catch (erreur) {
            statut.textContent = messageErreur(erreur);
            envoyer.disabled = false;
        }
    });
    return formulaire;
}
