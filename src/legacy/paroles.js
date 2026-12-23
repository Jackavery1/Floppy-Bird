/** Le ton du jeu : une satire pince-sans-rire de l'industrie musicale. Les consignes, elles, restent claires. */
import { t } from '../i18n.js';
import { OPENED_BY } from '../unlocks.js';

/** Ce que l'histoire ouvre dans le menu. */
export const ANNONCES = {
    [OPENED_BY.endless]: t(
        'Le mode sans fin est ouvert : difficulté au choix, scores et classement en ligne. Comme une carrière, mais avec des règles.'
    ),
    [OPENED_BY.daily]: t(
        'Le défi du jour est ouvert, dans le mode sans fin : un nouveau parcours chaque jour. La gloire expire à minuit.'
    ),
};

/** Une ligne de biographie, telle que le service de presse la voudrait. @type {Record<string, string>} */
export const BIOS = {
    riffbec: t('Stagiaire. Trois ans d’expérience demandés, zéro payé.'),
    boulonbat: t('Refuse tout morceau où la batterie ne passe pas en premier.'),
    escarbille: t('Assure l’ambiance. N’est plus assurée elle-même.'),
    hurlotte: t('Chante un peu fort. Les voisins ont déménagé, puis le village.'),
    grondin: t('Bassiste. Il est là depuis le début, personne n’a remarqué.'),
    orguepe: t('Formation classique. Le rappelle toutes les quatre minutes.'),
    theremite: t('Joue sans toucher l’instrument. Facture quand même la main-d’œuvre.'),
    accordillo: t('Attend le retour en grâce de l’accordéon depuis 1974.'),
    xylofaon: t('A percé très jeune. Cherche encore la suite.'),
    cornemouette: t('Un talent immense, surtout de loin.'),
    contrebasset: t('Voyage avec son instrument. Paie deux billets.'),
    metrognome: t('Toujours à l’heure. C’est toute sa personnalité.'),
    final: t('Ne fait rien de mal. Applique le règlement.'),
};

const CRITIQUES = [
    t('« Une prestation courte. C’est sa principale qualité. »'),
    t('« L’artiste a rencontré le décor. Le décor a gagné. »'),
    t('« Audacieux : jouer sans arriver au refrain. »'),
    t('« Le public en redemande. Du silence, surtout. »'),
    t('« On sent le travail. On aurait préféré l’entendre. »'),
    t('« Une chute remarquable, au sens propre. »'),
    t('« Prometteur, écrivions-nous déjà la dernière fois. »'),
];

const ELOGES = [
    t('Le public est debout. Il n’y avait pas de sièges.'),
    t('Maestro y voit le résultat de son enseignement.'),
    t('Une carrière est lancée. Elle rapporte déjà 0,003 €.'),
    t('Rappel demandé par trois personnes, dont ta mère.'),
    t('Un critique a souri. On vérifie.'),
];

/** Elles tournent au lieu d'être tirées au sort : pas deux fois la même de suite. */
const tourner = (phrases) => {
    let n = -1;
    return () => phrases[++n % phrases.length];
};
export const critique = tourner(CRITIQUES);
export const eloge = tourner(ELOGES);
