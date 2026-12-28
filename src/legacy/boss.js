/** Un boss par monde, plus le Silence. Trois phases : de plus en plus vite. */
import { t } from '../i18n.js';

/**
 * @typedef {{ nom: string, pv: number, vague: [number, number], pause: number, vitesse: number, ecart: number, phases: string[][] }} Boss
 * `vague` : amplitude et vitesse de son va-et-vient. `ecart` : largeur des ouvertures.
 */

/** @type {Record<string, Boss>} */
export const BOSS = {
    larsen: {
        nom: t('Larsen'),
        pv: 6,
        vague: [46, 0.018],
        pause: 114,
        vitesse: 2.3,
        ecart: 170,
        phases: [
            ['vibre', 'note', 'rayon', 'note'],
            ['vibre', 'disques', 'note', 'rayon', 'note'],
            ['rayon', 'vibre', 'note', 'disques', 'vibre', 'note'],
        ],
    },
    pilon: {
        nom: t('Marteau-Pilon'),
        pv: 6,
        vague: [70, 0.014],
        pause: 118,
        vitesse: 2.3,
        ecart: 204,
        phases: [
            ['presse', 'note', 'enclumes', 'note'],
            ['secousse', 'presse', 'note', 'enclumes', 'note'],
            ['charge', 'secousse', 'note', 'enclumes', 'presse', 'note'],
        ],
    },
    fusion: {
        nom: t('Fusion'),
        pv: 6,
        vague: [30, 0.022],
        pause: 100,
        vitesse: 2.5,
        ecart: 160,
        phases: [
            ['geysers', 'note', 'bombes', 'note'],
            ['meteore', 'geysers', 'note', 'bombes', 'note'],
            ['geysers', 'meteore', 'note', 'rayon', 'bombes', 'note'],
        ],
    },
    congere: {
        nom: t('Congère'),
        pv: 6,
        vague: [24, 0.012],
        pause: 108,
        vitesse: 2.4,
        ecart: 168,
        phases: [
            ['stalactites', 'note', 'boule', 'note'],
            ['bourrasque', 'note', 'stalactites', 'note'],
            ['boule', 'bourrasque', 'note', 'stalactites', 'tete', 'note'],
        ],
    },
    abysse: {
        nom: t('L’Abyssal'),
        pv: 6,
        vague: [60, 0.013],
        pause: 102,
        vitesse: 2.3,
        ecart: 152,
        phases: [
            ['tentacules', 'note', 'bulles', 'note'],
            ['encre', 'tentacules', 'note', 'charge', 'note'],
            ['bulles', 'encre', 'tentacules', 'note', 'charge', 'note'],
        ],
    },
    cantor: {
        nom: t('Cantor'),
        pv: 6,
        vague: [20, 0.02],
        pause: 112,
        vitesse: 2.4,
        ecart: 172,
        phases: [
            ['gamme', 'note', 'grille', 'note'],
            ['accords', 'gamme', 'note', 'grille', 'note'],
            ['grille', 'accords', 'note', 'gamme', 'gamme', 'note'],
        ],
    },
    courtjus: {
        nom: t('Court-Jus'),
        pv: 6,
        vague: [80, 0.03],
        pause: 92,
        vitesse: 2.9,
        ecart: 130,
        phases: [
            ['eclairs', 'note', 'etincelles', 'note'],
            ['double', 'eclairs', 'note', 'etincelles', 'note'],
            ['etincelles', 'eclairs', 'note', 'double', 'eclairs', 'note'],
        ],
    },
    crotale: {
        nom: t('Castagnettes'),
        pv: 6,
        vague: [40, 0.024],
        pause: 118,
        vitesse: 2.3,
        ecart: 206,
        phases: [
            ['machoires', 'note', 'serpent', 'note'],
            ['sable', 'note', 'machoires', 'note'],
            ['serpent', 'sable', 'note', 'machoires', 'machoires', 'note'],
        ],
    },
    grandpic: {
        nom: t('Grand Pic'),
        pv: 6,
        vague: [50, 0.016],
        pause: 112,
        vitesse: 2.3,
        ecart: 170,
        phases: [
            ['pics', 'note', 'plumes', 'note'],
            ['charge', 'plumes', 'note', 'pics', 'note'],
            ['plumes', 'pics', 'note', 'charge', 'pics', 'note'],
        ],
    },
    brume: {
        nom: t('Corne de Brume'),
        pv: 6,
        vague: [34, 0.02],
        pause: 114,
        vitesse: 2.3,
        ecart: 180,
        phases: [
            ['sirene', 'note', 'boomerang', 'note'],
            ['brouillard', 'note', 'sirene', 'note'],
            ['boomerang', 'brouillard', 'note', 'sirene', 'note'],
        ],
    },
    rideau: {
        nom: t('Le Rideau'),
        pv: 6,
        vague: [14, 0.02],
        pause: 100,
        vitesse: 2.5,
        ecart: 176,
        phases: [
            ['projecteur', 'note', 'moitie', 'note'],
            ['masques', 'note', 'projecteur', 'note'],
            ['moitie', 'masques', 'note', 'projecteur', 'moitie', 'note'],
        ],
    },
    coucou: {
        nom: t('Coucou'),
        pv: 6,
        vague: [90, 0.016],
        pause: 118,
        vitesse: 2.2,
        ecart: 196,
        phases: [
            ['engrenages', 'note', 'coucous', 'note'],
            ['boomerang', 'engrenages', 'note', 'coucous', 'note'],
            ['coucous', 'engrenages', 'note', 'etau', 'boomerang', 'note'],
        ],
    },
    silence: {
        nom: t('Le Silence'),
        pv: 12,
        vague: [40, 0.015],
        pause: 98,
        vitesse: 2.6,
        ecart: 186,
        phases: [
            ['moitie', 'note', 'sirene', 'note'],
            ['encre', 'serpent', 'note', 'projecteur', 'note'],
            ['tentacules', 'note', 'moitie', 'brouillard', 'note', 'charge', 'note'],
        ],
    },
};
/** À chaque phase, le boss accélère d'autant. */
export const ACCELERATION = 0.1;
