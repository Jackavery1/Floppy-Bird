/** Publier un score dans le classement mondial : pseudo, envoi, messages. */
import { t } from '../i18n.js';
import { element } from '../legacy/commandes.js';
import { STORAGE_KEYS } from '../storageKeys.js';
import { publier } from './service.js';

const NOM_MAX = 12;

const MESSAGES = {
    nom: t('Pseudo refusé : 2 à 12 lettres ou chiffres.'),
    'nom-pris': t('Pseudo déjà pris : choisis-en un autre.'),
    'hors-ligne': t('Partie commencée hors ligne : score non publiable.'),
    expire: t('Partie trop ancienne : score non publiable.'),
    'deja-publie': t('Score déjà publié.'),
    'trop-vite': t('Trop de demandes : réessaie dans une minute.'),
};
export const messageErreur = (erreur) =>
    MESSAGES[erreur.message] ?? t('Classement indisponible pour le moment.');

export function lireNomEnregistre() {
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

/** @returns {HTMLElement | null} rien s'il n'y a pas de partie à publier */
export function creerFormulaire({ partie, score, afficher, statut, avantEnvoi }) {
    if (!partie || partie.publiee || score < 1) return null;
    const champ = element('input', {
        id: 'classement-nom',
        maxLength: NOM_MAX,
        minLength: 2,
        required: true,
        autocomplete: 'nickname',
        value: lireNomEnregistre(),
    });
    const envoyer = element('button', { textContent: t('Publier') });
    const formulaire = element('form', { className: 'classement-publier' }, [
        element('label', {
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
