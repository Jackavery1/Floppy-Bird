/** Fenêtres annexes de l'aventure : trophées et sauvegarde. */
import { ACHIEVEMENTS } from '../achievements.js';
import { t } from '../i18n.js';
import { loadUnlockedAchievements } from '../metaStorage.js';
import { appliquerCode, creerCode } from '../sauvegarde.js';
import { element, ouvrirFenetre } from './commandes.js';
import { lireProgression } from './progression.js';

/** Tous les trophées, gagnés ou non, avec ce qu'ils demandent. */
export function listeTrophees() {
    const gagnes = loadUnlockedAchievements();
    // Le rappel dévoilerait la fin de l'histoire.
    const fini = lireProgression().gagnes.includes('final');
    const lignes = ACHIEVEMENTS.map(({ id, title, desc }) => {
        const gagne = gagnes.includes(id);
        const secret = id === 'legacy_encore' && !fini;
        return element('li', { className: gagne ? 'gagnee' : '' }, [
            element('span', { textContent: gagne ? '★' : '☆', ariaHidden: 'true' }),
            element('div', {}, [
                element('strong', { textContent: secret ? '???' : title }),
                element('small', {
                    textContent: secret ? t('Un secret, après la fin de l’histoire') : desc,
                }),
                ...(gagne
                    ? [element('span', { className: 'visually-hidden', textContent: t('(gagné)') })]
                    : []),
            ]),
        ]);
    });
    return element('ul', { className: 'legacy-etoiles legacy-trophees' }, lignes);
}

/** @param {() => void} retour */
export function montrerTrophees(retour) {
    const gagnes = loadUnlockedAchievements();
    ouvrirFenetre({
        titre: t('Trophées · {n}/{total}', { n: gagnes.length, total: ACHIEVEMENTS.length }),
        contenu: [listeTrophees()],
        actions: [{ texte: t('Retour'), action: retour }],
        onEchap: retour,
        lire: true,
    });
}

/** Un code à copier d'un appareil, à coller sur l'autre. @param {() => void} retour */
export function montrerSauvegarde(retour, recharger = () => location.reload()) {
    const zone = /** @type {HTMLTextAreaElement} */ (
        element('textarea', { value: creerCode(), rows: 4, spellcheck: false })
    );
    zone.setAttribute('aria-label', t('Code de sauvegarde'));
    const etat = element('p', { className: 'legacy-clin' });
    etat.setAttribute('role', 'status');
    const outil = (texte, action) => {
        const noeud = element('button', { type: 'button', textContent: texte });
        noeud.addEventListener('click', action);
        return noeud;
    };
    const copier = async () => {
        zone.value = creerCode();
        zone.select();
        try {
            await navigator.clipboard.writeText(zone.value);
            etat.textContent = t('Code copié.');
        } catch {
            etat.textContent = t('Copie le texte sélectionné.');
        }
    };
    const charger = () => {
        if (appliquerCode(zone.value)) recharger();
        else etat.textContent = t('Ce code n’est pas valable. Colle-le en entier.');
    };
    ouvrirFenetre({
        titre: t('Sauvegarde'),
        contenu: [
            element('p', {
                textContent: t(
                    'Pour continuer sur un autre appareil : copie ce code, puis colle-le là-bas.'
                ),
            }),
            zone,
            etat,
            element('div', { className: 'legacy-son' }, [
                outil(t('Copier mon code'), copier),
                outil(t('Charger ce code'), charger),
            ]),
            element('p', {
                className: 'legacy-clin',
                textContent: t('Charger un code remplace la partie de cet appareil.'),
            }),
        ],
        actions: [{ texte: t('Retour'), action: retour }],
        onEchap: retour,
    });
}
