/** Les petites phrases du jeu : un clin d'œil, jamais méchant. Les consignes, elles, restent claires. */
import { t } from '../i18n.js';
import { OPENED_BY } from '../unlocks.js';

/** Ce que l'histoire ouvre dans le menu. */
export const ANNONCES = {
    [OPENED_BY.endless]: t(
        'Le mode sans fin est ouvert : choisis ta difficulté et bats ton record. Il t’attend au menu.'
    ),
    [OPENED_BY.daily]: t(
        'Le défi du jour est ouvert : un nouveau parcours chaque jour, dans le mode sans fin.'
    ),
};

/** Présentation de chaque personnage. @type {Record<string, string>} */
export const BIOS = {
    riffbec: t('Toujours partant. Souvent le premier à se cogner.'),
    boulonbat: t('Tape sur tout. Parfois en rythme.'),
    escarbille: t('Met le feu à chaque concert. Désolée pour les rideaux.'),
    hurlotte: t('Murmure rarement. Même en secret.'),
    grondin: t('Très calme. Peut-être qu’il dort.'),
    orguepe: t('Joue de grandes choses. Le fait savoir.'),
    theremite: t('Joue sans toucher son instrument. Personne ne sait comment.'),
    accordillo: t('Se met en boule pour un rien. Et rebondit.'),
    xylofaon: t('Saute d’une note à l’autre. En rate quelques-unes.'),
    cornemouette: t('Beaucoup de souffle. Beaucoup trop.'),
    contrebasset: t('Vit la tête en bas. Trouve que ce sont les autres.'),
    metrognome: t('Toujours à l’heure. Et il te le rappelle.'),
    maestro: t('A tout appris d’un petit oiseau jaune. Préfère ne pas en parler.'),
    final: t('Il n’aime pas la musique. Ni le bruit. Ni toi.'),
    apaise: t('Il a retrouvé sa place : entre deux notes. Il rejoue pour s’amuser.'),
};

const ENCOURAGEMENTS = [
    t('Le décor n’a rien senti, lui.'),
    t('Presque ! De loin, c’était très beau.'),
    t('Riffbec dit qu’il l’a fait exprès.'),
    t('Maestro n’a rien vu. Recommence vite.'),
    t('Même les légendes ont un peu mal au bec.'),
];

const BRAVOS = [
    t('Même Maestro aurait applaudi.'),
    t('Les couleurs reviennent, la musique aussi.'),
    t('Et presque sans se cogner !'),
    t('Le public en redemande.'),
];

/** Elles tournent au lieu d'être tirées au sort : pas deux fois la même de suite. */
const tourner = (phrases) => {
    let n = -1;
    return () => phrases[++n % phrases.length];
};
export const encouragement = tourner(ENCOURAGEMENTS);
export const bravo = tourner(BRAVOS);
