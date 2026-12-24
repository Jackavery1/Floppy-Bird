/** Sauvegardes prêtes à l'emploi, pour retrouver n'importe quel moment du jeu. */
import { NIVEAUX } from '../legacy/niveaux.js';
import { highScoreKey, STORAGE_KEYS } from '../storageKeys.js';

const COPIE = 'dev-ma-sauvegarde';
/** Les réglages de l'appareil ne font pas partie d'une progression. */
const REGLAGES = [
    STORAGE_KEYS.muted,
    STORAGE_KEYS.volume,
    STORAGE_KEYS.haptics,
    STORAGE_KEYS.music,
    STORAGE_KEYS.language,
    STORAGE_KEYS.renderScale,
];

const jusqua = (id) =>
    NIVEAUX.slice(0, NIVEAUX.findIndex((niveau) => niveau.id === id) + 1).map(({ id: i }) => i);
const histoire = (id) => ({
    [STORAGE_KEYS.veteran]: '0',
    [STORAGE_KEYS.tutorialSeen]: '1',
    [STORAGE_KEYS.legacy]: JSON.stringify({ vue: true, tuto: true, gagnes: jusqua(id) }),
});
const floppy = { [highScoreKey('normal')]: '50' };

export const PROFILS = Object.freeze({
    'Tout premier lancement': { [STORAGE_KEYS.veteran]: '0' },
    'Après Larsen (sans fin ouvert)': histoire('riffbec-boss'),
    'Après Marteau-Pilon (défi ouvert)': histoire('boulonbat-boss'),
    'Juste avant le Silence': histoire('metrognome-boss'),
    'Tout gagné': histoire(NIVEAUX.at(-1).id),
    'Tout gagné, trois étoiles partout': {
        ...histoire(NIVEAUX.at(-1).id),
        [STORAGE_KEYS.legacy]: JSON.stringify({
            vue: true,
            tuto: true,
            gagnes: NIVEAUX.map(({ id }) => id),
            etoiles: Object.fromEntries(NIVEAUX.map(({ id }) => [id, 7])),
        }),
    },
    'Tout gagné, Floppy trouvé': { ...histoire(NIVEAUX.at(-1).id), ...floppy },
});

const lire = () =>
    Object.fromEntries(Object.keys(localStorage).map((cle) => [cle, localStorage.getItem(cle)]));

function remplacer(contenu) {
    const garde = Object.entries(lire()).filter(([cle]) => cle === COPIE || REGLAGES.includes(cle));
    localStorage.clear();
    for (const [cle, valeur] of [...garde, ...Object.entries(contenu)])
        localStorage.setItem(cle, valeur);
}

export const aUneCopie = () => localStorage.getItem(COPIE) !== null;

/** Comme un tout nouveau joueur, sur cet appareil. Les réglages restent. */
export const recommencerLeJeu = () => appliquerProfil('Tout premier lancement');

/** La vraie sauvegarde est mise de côté une seule fois, avant le premier profil. */
export function appliquerProfil(nom) {
    if (!aUneCopie()) localStorage.setItem(COPIE, JSON.stringify(lire()));
    remplacer(PROFILS[nom]);
}

export function reprendreMaSauvegarde() {
    const copie = JSON.parse(localStorage.getItem(COPIE) ?? '{}');
    remplacer(copie);
    localStorage.removeItem(COPIE);
}
