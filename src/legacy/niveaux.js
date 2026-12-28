/** Les mondes du mode aventure : un personnage, une façon de voler, cinq niveaux et un boss. */
import { t } from '../i18n.js';
import { SUITE } from './niveauxSuite.js';

/**
 * Les règles d'une suite d'obstacles. `passages` : hauteur du centre de chaque ouverture.
 * `balancement` les obstacles montent et descendent, `pulsation` les ouvertures se resserrent,
 * `blocs` l'obstacle est au centre et on passe autour, `deux` une seconde ouverture à cette
 * distance, `melodie` rien que des notes, `points` un point tous les tant d'obstacles.
 * @typedef {{ passages?: number[], ecart?: number, espacement?: number, balancement?: number, rythme?: number, pulsation?: number, blocs?: boolean, deux?: number, melodie?: boolean, notesTous?: number, notesPar?: number, points?: number }} Section
 */
/**
 * Un niveau est une section, ou plusieurs à la suite dans `sections`. Le reste est facultatif :
 * `elan` le défilement accélère et ralentit, `course` il accélère jusqu'au bout, `piege` des
 * projectiles traversent l'écran, `courants` des colonnes d'air poussent, `noir` on ne voit que
 * près de soi.
 * @typedef {Section & { id: string, type: 'parcours' | 'boss' | 'libre', titre: string, monde: string, musique: 'jeu' | 'hardcore' | 'defi', decor?: string, obstacle?: string, boss?: string, relais?: boolean, vitesse?: number, elan?: number, course?: number, noir?: boolean, courants?: { tous: number, large: number, force: number }, piege?: { type: string, tous: number, vitesse: number, dessin: string }, sections?: Section[] }} Niveau
 */

export const MONDES = Object.freeze({
    riffbec: {
        nom: 'Riffbec',
        role: t('guitare'),
        lieu: t('La salle de concert'),
        vol: 'battement',
    },
    boulonbat: { nom: 'Boulonbat', role: t('batterie'), lieu: t('L’usine'), vol: 'lourd' },
    escarbille: { nom: 'Escarbille', role: t('feu de scène'), lieu: t('Le volcan'), vol: 'plane' },
    hurlotte: { nom: 'Hurlotte', role: t('chant'), lieu: t('La forêt gelée'), vol: 'blizzard' },
    grondin: { nom: 'Grondin', role: t('basse'), lieu: t('L’épave'), vol: 'nage' },
    orguepe: { nom: 'Orguêpe', role: t('claviers'), lieu: t('La cathédrale'), vol: 'zigzag' },
    theremite: {
        nom: 'Thérémite',
        role: t('thérémine'),
        lieu: t('Le laboratoire'),
        vol: 'theremine',
    },
    accordillo: { nom: 'Accordillo', role: t('accordéon'), lieu: t('Le désert'), vol: 'rebond' },
    xylofaon: { nom: 'Xylofaon', role: t('xylophone'), lieu: t('La clairière'), vol: 'echelle' },
    cornemouette: {
        nom: 'Cornemouette',
        role: t('cornemuse'),
        lieu: t('La falaise'),
        vol: 'souffle',
    },
    contrebasset: {
        nom: 'Contrebasset',
        role: t('contrebasse'),
        lieu: t('L’opéra'),
        vol: 'inverse',
    },
    metrognome: { nom: 'Métrognome', role: t('tempo'), lieu: t('L’horloge'), vol: 'metronome' },
});

/** Le maître, une fois l'histoire finie. Il ne fait partie ni du relais ni de la tournée. */
const MAESTRO = {
    nom: 'Maestro',
    role: t('chef d’orchestre'),
    lieu: t('Sur les tuyaux de sa jeunesse'),
    vol: 'battement',
    dessin: 'maestro-vol',
};

/** @param {string} monde @returns {{ nom: string, role: string, lieu: string, vol: string, dessin?: string }} */
export const ficheDe = (monde) => (monde === 'maestro' ? MAESTRO : MONDES[monde]);

/** Un couloir continu, qui serpente. */
const tunnel = (nombre, amplitude, periode) =>
    Array.from({ length: nombre }, (_, i) =>
        Math.round(
            236 +
                Math.min(1, i / 8) *
                    amplitude *
                    (0.72 * Math.sin(i / periode) + 0.28 * Math.sin((i / periode) * 2.3))
        )
    );

const parcours = (id, titre, musique, reglages) => ({
    id,
    type: 'parcours',
    titre,
    monde: id.split('-')[0],
    musique,
    ...reglages,
});
const combat = (monde, titre, boss) => ({
    id: `${monde}-boss`,
    type: 'boss',
    titre,
    monde,
    boss,
    musique: 'hardcore',
});

/** @type {readonly Niveau[]} */
export const NIVEAUX = Object.freeze([
    parcours('riffbec-1', t('La répétition'), 'jeu', {
        vitesse: 2.2,
        ecart: 150,
        espacement: 196,
        passages: [236, 270, 210, 180, 230, 290, 320, 260, 200, 250, 310, 240],
    }),
    parcours('riffbec-2', t('Le concert'), 'jeu', {
        vitesse: 2.5,
        ecart: 140,
        espacement: 200,
        balancement: 18,
        passages: [240, 200, 260, 310, 270, 200, 160, 220, 290, 330, 280, 220, 180, 250, 310, 240],
    }),
    ...SUITE.riffbec,
    combat('riffbec', t('Larsen'), 'larsen'),

    parcours('boulonbat-1', t('La chaîne de montage'), 'hardcore', {
        vitesse: 2.3,
        ecart: 158,
        espacement: 216,
        balancement: 32,
        rythme: 0.045,
        passages: [300, 330, 260, 300, 350, 280, 240, 310, 350, 290, 250, 320],
    }),
    parcours('boulonbat-2', t('Les presses'), 'hardcore', {
        vitesse: 2.4,
        ecart: 196,
        espacement: 210,
        pulsation: 0.3,
        rythme: 0.05,
        passages: [320, 280, 340, 260, 300, 350, 270, 230, 300, 350, 280, 240, 320, 300],
    }),
    ...SUITE.boulonbat,
    combat('boulonbat', t('Marteau-Pilon'), 'pilon'),

    parcours('escarbille-1', t('La coulée'), 'defi', {
        vitesse: 2.5,
        ecart: 122,
        espacement: 168,
        passages: [240, 200, 160, 200, 260, 310, 350, 310, 250, 190, 150, 210, 270, 320, 260, 200],
    }),
    parcours('escarbille-2', t('La cheminée'), 'defi', {
        vitesse: 2.5,
        ecart: 176,
        espacement: 44,
        notesTous: 3,
        notesPar: 1,
        passages: tunnel(78, 120, 6.5),
    }),
    ...SUITE.escarbille,
    combat('escarbille', t('Fusion'), 'fusion'),

    parcours('hurlotte-1', t('Le blizzard'), 'jeu', {
        vitesse: 2.1,
        ecart: 154,
        espacement: 204,
        passages: [240, 210, 260, 300, 250, 190, 230, 290, 330, 270, 220, 260],
    }),
    parcours('hurlotte-2', t('L’avalanche'), 'jeu', {
        vitesse: 2.1,
        ecart: 172,
        espacement: 250,
        piege: { type: 'tete', tous: 190, vitesse: 3.4, dessin: 'congere' },
        passages: [240, 280, 220, 300, 250, 200, 270, 310, 240, 210, 280],
    }),
    ...SUITE.hurlotte,
    combat('hurlotte', t('Congère'), 'congere'),

    parcours('grondin-1', t('La cale inondée'), 'defi', {
        vitesse: 2,
        ecart: 134,
        espacement: 190,
        balancement: 12,
        passages: [240, 290, 340, 300, 230, 170, 140, 210, 280, 340, 270, 200],
    }),
    parcours('grondin-2', t('Le champ de mines'), 'defi', {
        vitesse: 2.1,
        blocs: true,
        ecart: 84,
        espacement: 156,
        balancement: 40,
        passages: [240, 330, 160, 270, 380, 210, 120, 300, 230, 350, 170, 260, 390, 200, 290],
    }),
    ...SUITE.grondin,
    combat('grondin', t('L’Abyssal'), 'abysse'),

    parcours('orguepe-1', t('La fugue'), 'defi', {
        vitesse: 2.7,
        ecart: 94,
        espacement: 176,
        passages: [240, 180, 260, 330, 270, 180, 120, 200, 290, 350, 280, 200, 260, 330, 250, 180],
    }),
    parcours('orguepe-2', t('Les grandes orgues'), 'defi', {
        vitesse: 2.8,
        ecart: 134,
        espacement: 44,
        notesTous: 3,
        notesPar: 1,
        passages: tunnel(84, 130, 5.4),
    }),
    ...SUITE.orguepe,
    combat('orguepe', t('Cantor'), 'cantor'),

    parcours('theremite-1', t('L’orage en bocal'), 'defi', {
        vitesse: 3,
        ecart: 112,
        espacement: 150,
        balancement: 24,
        rythme: 0.04,
        passages: [
            240, 160, 260, 360, 300, 180, 110, 220, 330, 390, 280, 170, 260, 350, 220, 130, 240,
            340, 260, 200,
        ],
    }),
    parcours('theremite-2', t('Haute tension'), 'defi', {
        vitesse: 2.9,
        ecart: 112,
        espacement: 190,
        piege: { type: 'disques', tous: 130, vitesse: 3.8, dessin: 'courtjus' },
        passages: [240, 180, 300, 370, 250, 140, 230, 340, 290, 160, 250, 360, 240, 170, 290],
    }),
    ...SUITE.theremite,
    combat('theremite', t('Court-Jus'), 'courtjus'),

    parcours('accordillo-1', t('Le grand bond'), 'jeu', {
        vitesse: 2.3,
        ecart: 176,
        espacement: 230,
        passages: [382, 382, 270, 382, 270, 270, 382, 270, 382, 382, 270, 270],
    }),
    parcours('accordillo-2', t('Le canyon'), 'jeu', {
        vitesse: 2.4,
        blocs: true,
        ecart: 86,
        espacement: 220,
        passages: [422, 250, 422, 422, 230, 422, 280, 250, 422, 422, 270, 422, 240],
    }),
    ...SUITE.accordillo,
    combat('accordillo', t('Castagnettes'), 'crotale'),

    parcours('xylofaon-1', t('La gamme'), 'jeu', {
        vitesse: 2.1,
        ecart: 108,
        espacement: 190,
        passages: [248, 198, 248, 298, 348, 298, 248, 198, 148, 198, 248, 298, 248],
    }),
    parcours('xylofaon-2', t('Les lames folles'), 'jeu', {
        vitesse: 2.2,
        ecart: 146,
        espacement: 184,
        pulsation: 0.34,
        rythme: 0.04,
        passages: [248, 298, 198, 148, 248, 348, 298, 198, 148, 98, 198, 298, 348, 248],
    }),
    ...SUITE.xylofaon,
    combat('xylofaon', t('Grand Pic'), 'grandpic'),

    parcours('cornemouette-1', t('Le grand large'), 'jeu', {
        vitesse: 2,
        ecart: 160,
        espacement: 214,
        passages: [260, 220, 280, 330, 270, 210, 180, 250, 320, 280, 220, 260],
    }),
    parcours('cornemouette-2', t('Les bourrasques'), 'jeu', {
        vitesse: 2.2,
        ecart: 166,
        espacement: 220,
        elan: 0.4,
        passages: [260, 320, 250, 190, 260, 330, 290, 210, 260, 340, 270, 200, 250],
    }),
    ...SUITE.cornemouette,
    combat('cornemouette', t('Corne de Brume'), 'brume'),

    parcours('contrebasset-1', t('L’envers du décor'), 'defi', {
        vitesse: 2.6,
        blocs: true,
        ecart: 230,
        espacement: 230,
        passages: [390, 80, 390, 390, 80, 390, 80, 80, 390, 80, 390, 80, 390],
    }),
    parcours('contrebasset-2', t('Le grand air'), 'defi', {
        vitesse: 2.5,
        ecart: 176,
        espacement: 212,
        balancement: 20,
        passages: [300, 180, 290, 340, 200, 140, 260, 330, 210, 150, 280, 320, 190, 250],
    }),
    ...SUITE.contrebasset,
    combat('contrebasset', t('Le Rideau'), 'rideau'),

    // Hauteurs prises dans l'ordre du balancier : la prochaine ouverture arrive toujours à temps.
    parcours('metrognome-1', t('Tic'), 'defi', {
        vitesse: 2.2,
        ecart: 152,
        espacement: 236,
        passages: [335, 290, 140, 345, 290, 130, 330, 230, 145, 340, 245, 130],
    }),
    parcours('metrognome-2', t('Tac'), 'defi', {
        vitesse: 2.3,
        ecart: 164,
        espacement: 236,
        balancement: 26,
        rythme: 0.036,
        passages: [275, 185, 290, 235, 320, 220, 170, 345, 145, 195, 340, 185],
    }),
    ...SUITE.metrognome,
    combat('metrognome', t('Coucou'), 'coucou'),

    {
        id: 'final',
        type: 'boss',
        titre: t('Le Silence'),
        monde: 'riffbec',
        decor: 'silence',
        boss: 'silence',
        relais: true,
        musique: 'hardcore',
    },
]);

/** Hors de l'histoire : le numéro de Maestro, entre des tuyaux, comme à ses débuts. */
export const RAPPEL = parcours('maestro-1', t('Le rappel'), 'hardcore', {
    decor: 'couchant',
    obstacle: 'tuyau',
    vitesse: 2.7,
    ecart: 126,
    espacement: 186,
    balancement: 16,
    passages: [
        240, 200, 260, 310, 250, 180, 150, 220, 300, 340, 270, 200, 250, 320, 260, 190, 140, 210,
        290, 230, 170, 240, 310, 350, 280, 210, 160, 240,
    ],
});

/** Tout ce qui se joue, dans l'ordre : l'histoire, puis le rappel. */
export const EPREUVES = Object.freeze([...NIVEAUX, RAPPEL]);

/**
 * Chaque épreuve ouvre la suivante, d'un monde à l'autre : la baguette passe de main en main.
 * Les douze boss vaincus, le Silence se montre.
 * @param {number} index @param {readonly string[]} gagnes identifiants des épreuves réussies
 */
export function estOuvert(index, gagnes) {
    return (
        index === 0 || gagnes.includes(NIVEAUX[index].id) || gagnes.includes(NIVEAUX[index - 1].id)
    );
}
