/**
 * Le premier vol : trois gestes, appris l'un après l'autre avec Riffbec. On ne peut pas perdre ;
 * une étape ratée se représente jusqu'à ce qu'elle soit réussie. Sans affichage, comme `logique.js`.
 */
import { t } from '../i18n.js';
import { creerPartie, LARGEUR_OBSTACLE, OISEAU_X } from './logique.js';

/** Hors de l'écran, en attendant leur étape. */
const LOIN = 1e6;
const APPUIS = 5;
const DEVANT = 300;
const HAUTEURS = [230, 200, 260];
const PAS_ENTRE_PILIERS = 190;
/** Temps laissé pour lire ce qui vient d'être réussi. */
const SOUFFLE = 70;

export const NIVEAU_TUTO = Object.freeze({
    id: 'tuto',
    type: 'parcours',
    titre: t('Premier vol'),
    monde: 'riffbec',
    musique: 'jeu',
    vitesse: 1.8,
    ecart: 176,
    espacement: PAS_ENTRE_PILIERS,
    passages: HAUTEURS,
    notesPar: 2,
});

export const ETAPES = Object.freeze([
    t('Appuie pour battre des ailes'),
    t('Attrape les notes. Dix notes rendent un cœur'),
    t('Passe entre les piliers sans les toucher'),
]);

/** @param {string} difficulte */
export function creerTutoriel(difficulte) {
    const etat = creerPartie(NIVEAU_TUTO, difficulte);
    for (const objet of [...etat.obstacles, ...etat.notes]) objet.x = LOIN;
    etat.lecon = { etape: 0, appuis: 0, attente: 0, part: 0 };
    return etat;
}

const passe = ({ x }, etat) => x - etat.distance + LARGEUR_OBSTACLE < OISEAU_X - 16;

function poserNotes(etat) {
    etat.notes.forEach((note, i) => {
        if (note.prise) return;
        note.x = etat.distance + DEVANT + i * 80;
        note.y = 230 + 34 * Math.sin(i * 1.5);
    });
}

function poserPiliers(etat) {
    etat.obstacles.forEach((pilier, i) => {
        pilier.x = etat.distance + DEVANT + 40 + i * PAS_ENTRE_PILIERS;
    });
}

/**
 * À appeler après chaque pas de jeu.
 * @param {ReturnType<typeof creerTutoriel>} etat @param {string[]} evenements
 * @returns {{ consigne?: string, message?: string }} ce qu'il faut afficher, si cela change
 */
export function suivreLecon(etat, evenements) {
    const { lecon, oiseau } = etat;
    etat.coeurs = etat.coeursMax;
    // Tant que rien n'a été appuyé, Riffbec attend en l'air.
    if (lecon.etape === 0 && lecon.appuis === 0 && !evenements.includes('appui')) {
        oiseau.y = 230;
        oiseau.vy = 0;
    }
    if (lecon.attente > 0) {
        if (--lecon.attente > 0) return {};
        lecon.etape++;
        lecon.part = lecon.etape / 3;
        if (lecon.etape === 1) poserNotes(etat);
        if (lecon.etape === 2) poserPiliers(etat);
        return lecon.etape < 3 ? { consigne: ETAPES[lecon.etape] } : {};
    }
    const reussi = () => {
        lecon.attente = SOUFFLE;
        return { message: t('Bien !') };
    };
    if (lecon.etape === 0) {
        if (evenements.includes('appui') && ++lecon.appuis >= APPUIS) return reussi();
    } else if (lecon.etape === 1) {
        if (etat.notes.every(({ prise }) => prise)) return reussi();
        const restantes = etat.notes.filter(({ prise }) => !prise);
        if (restantes.every((note) => note.x - etat.distance < 0)) poserNotes(etat);
    } else if (lecon.etape === 2) {
        if (evenements.includes('blessure')) {
            poserPiliers(etat);
            return { message: t('Presque ! On recommence') };
        }
        if (etat.obstacles.every((pilier) => passe(pilier, etat))) return reussi();
    } else if (!etat.fini) {
        etat.fini = 'gagne';
        return { message: t('Tu sais voler !'), consigne: t('La leçon te sera facturée') };
    }
    return {};
}
