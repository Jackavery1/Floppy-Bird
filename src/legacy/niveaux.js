/** Les mondes du mode aventure : un personnage, une façon de voler, un décor, des épreuves. */
import { t } from '../i18n.js';

/**
 * `passages` : hauteur du centre de chaque ouverture. `balancement` : les obstacles montent et
 * descendent de tant de pixels.
 * @typedef {{ id: string, type: 'parcours' | 'boss', titre: string, monde: string, vol: string, musique: 'jeu' | 'hardcore' | 'defi', vitesse?: number, ecart?: number, espacement?: number, balancement?: number, rythme?: number, passages?: number[] }} Niveau
 */

export const MONDES = Object.freeze({
    riffbec: { nom: 'Riffbec', role: t('guitare'), lieu: t('La salle de concert') },
    boulonbat: { nom: 'Boulonbat', role: t('batterie'), lieu: t('L’usine') },
    escarbille: { nom: 'Escarbille', role: t('feu de scène'), lieu: t('Le volcan') },
    hurlotte: { nom: 'Hurlotte', role: t('chant'), lieu: t('La forêt gelée') },
    grondin: { nom: 'Grondin', role: t('basse'), lieu: t('L’épave') },
    orguepe: { nom: 'Orguêpe', role: t('claviers'), lieu: t('La cathédrale') },
    theremite: { nom: 'Thérémite', role: t('thérémine'), lieu: t('Le laboratoire') },
    accordillo: { nom: 'Accordillo', role: t('accordéon'), lieu: t('Le désert') },
});

/** @type {readonly Niveau[]} */
export const NIVEAUX = Object.freeze([
    {
        id: 'riffbec-1',
        type: 'parcours',
        titre: t('La répétition'),
        monde: 'riffbec',
        vol: 'battement',
        musique: 'jeu',
        vitesse: 2.2,
        ecart: 138,
        espacement: 196,
        balancement: 0,
        passages: [236, 270, 210, 180, 230, 290, 320, 260, 200, 250, 310, 240],
    },
    {
        id: 'riffbec-2',
        type: 'parcours',
        titre: t('Le concert'),
        monde: 'riffbec',
        vol: 'battement',
        musique: 'jeu',
        vitesse: 2.5,
        ecart: 130,
        espacement: 200,
        balancement: 24,
        passages: [240, 200, 260, 310, 270, 200, 160, 220, 290, 330, 280, 220, 180, 250, 310, 240],
    },
    {
        id: 'riffbec-boss',
        type: 'boss',
        titre: t('Larsen'),
        monde: 'riffbec',
        vol: 'battement',
        musique: 'hardcore',
    },
    {
        id: 'boulonbat-1',
        type: 'parcours',
        titre: t('La chaîne de montage'),
        monde: 'boulonbat',
        vol: 'lourd',
        musique: 'hardcore',
        vitesse: 2.3,
        ecart: 158,
        espacement: 216,
        balancement: 44,
        rythme: 0.045,
        passages: [300, 330, 260, 300, 350, 280, 240, 310, 350, 290, 250, 320],
    },
    {
        id: 'escarbille-1',
        type: 'parcours',
        titre: t('La coulée'),
        monde: 'escarbille',
        vol: 'plane',
        musique: 'defi',
        vitesse: 2.5,
        ecart: 122,
        espacement: 168,
        balancement: 0,
        passages: [240, 200, 160, 200, 260, 310, 350, 310, 250, 190, 150, 210, 270, 320, 260, 200],
    },
    {
        id: 'hurlotte-1',
        type: 'parcours',
        titre: t('Le blizzard'),
        monde: 'hurlotte',
        vol: 'blizzard',
        musique: 'jeu',
        vitesse: 2.1,
        ecart: 146,
        espacement: 204,
        balancement: 0,
        passages: [240, 210, 260, 300, 250, 190, 230, 290, 330, 270, 220, 260],
    },
    {
        id: 'grondin-1',
        type: 'parcours',
        titre: t('La cale inondée'),
        monde: 'grondin',
        vol: 'nage',
        musique: 'defi',
        vitesse: 2,
        ecart: 134,
        espacement: 190,
        balancement: 12,
        passages: [240, 290, 340, 300, 230, 170, 140, 210, 280, 340, 270, 200],
    },
    {
        id: 'orguepe-1',
        type: 'parcours',
        titre: t('La fugue'),
        monde: 'orguepe',
        vol: 'zigzag',
        musique: 'defi',
        vitesse: 2.6,
        ecart: 122,
        espacement: 176,
        balancement: 0,
        passages: [240, 180, 260, 330, 270, 180, 120, 200, 290, 350, 280, 200, 260, 330, 250, 180],
    },
    {
        id: 'theremite-1',
        type: 'parcours',
        titre: t('L’orage en bocal'),
        monde: 'theremite',
        vol: 'theremine',
        musique: 'defi',
        vitesse: 3,
        ecart: 92,
        espacement: 150,
        balancement: 34,
        rythme: 0.04,
        passages: [
            240, 160, 260, 360, 300, 180, 110, 220, 330, 390, 280, 170, 260, 350, 220, 130, 240,
            340, 260, 200,
        ],
    },
    {
        id: 'accordillo-1',
        type: 'parcours',
        titre: t('Le grand bond'),
        monde: 'accordillo',
        vol: 'rebond',
        musique: 'jeu',
        vitesse: 2.3,
        ecart: 176,
        espacement: 230,
        balancement: 0,
        passages: [382, 382, 270, 382, 270, 270, 382, 270, 382, 382, 270, 270],
    },
]);

const DERNIER_DE_RIFFBEC = 'riffbec-boss';

/**
 * Riffbec d'abord, une épreuve après l'autre ; son boss ouvre tous les autres mondes.
 * @param {number} index @param {readonly string[]} gagnes identifiants des épreuves réussies
 */
export function estOuvert(index, gagnes) {
    if (index === 0) return true;
    const niveau = NIVEAUX[index];
    if (niveau.monde === 'riffbec') return gagnes.includes(NIVEAUX[index - 1].id);
    return gagnes.includes(DERNIER_DE_RIFFBEC);
}
