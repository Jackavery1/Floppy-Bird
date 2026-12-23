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
            ['onde', 'note', 'rayon', 'note'],
            ['onde', 'rayon', 'note', 'disques', 'note'],
            ['rayon', 'disques', 'note', 'onde', 'rayon', 'note'],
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
            ['etau', 'note', 'charge', 'note'],
            ['etau', 'charge', 'note', 'etau', 'note'],
            ['charge', 'etau', 'note', 'charge', 'note'],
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
            ['bombes', 'note', 'rayon', 'note'],
            ['bombes', 'rayon', 'note', 'bombes', 'note'],
            ['rayon', 'bombes', 'note', 'onde', 'bombes', 'note'],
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
            ['tete', 'note', 'onde', 'note'],
            ['tete', 'onde', 'note', 'tete', 'note'],
            ['onde', 'tete', 'note', 'bombes', 'note'],
        ],
    },
    abysse: {
        nom: t('L’Abyssal'),
        pv: 6,
        vague: [60, 0.013],
        pause: 116,
        vitesse: 2.3,
        ecart: 164,
        phases: [
            ['serpent', 'note', 'charge', 'note'],
            ['serpent', 'charge', 'note', 'serpent', 'note'],
            ['charge', 'serpent', 'note', 'charge', 'note'],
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
            ['grille', 'note', 'onde', 'note'],
            ['grille', 'onde', 'note', 'grille', 'note'],
            ['onde', 'grille', 'note', 'rayon', 'note'],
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
            ['double', 'note', 'disques', 'note'],
            ['double', 'disques', 'note', 'double', 'note'],
            ['tete', 'double', 'note', 'disques', 'double', 'note'],
        ],
    },
    crotale: {
        nom: t('Castagnettes'),
        pv: 6,
        vague: [40, 0.024],
        pause: 118,
        vitesse: 2.3,
        ecart: 190,
        phases: [
            ['serpent', 'note', 'bombes', 'note'],
            ['serpent', 'note', 'moitie', 'note'],
            ['moitie', 'serpent', 'note', 'bombes', 'note'],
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
            ['pics', 'note', 'tete', 'note'],
            ['pics', 'tete', 'note', 'pics', 'note'],
            ['tete', 'pics', 'note', 'charge', 'note'],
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
            ['boomerang', 'note', 'onde', 'note'],
            ['boomerang', 'onde', 'note', 'boomerang', 'note'],
            ['onde', 'boomerang', 'note', 'moitie', 'note'],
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
            ['moitie', 'note', 'moitie', 'note'],
            ['moitie', 'boomerang', 'note', 'moitie', 'note'],
            ['moitie', 'moitie', 'note', 'serpent', 'note'],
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
            ['boomerang', 'note', 'charge', 'note'],
            ['boomerang', 'charge', 'note', 'etau', 'note'],
            ['charge', 'boomerang', 'note', 'etau', 'note'],
        ],
    },
    silence: {
        nom: t('Le Silence'),
        pv: 12,
        vague: [40, 0.015],
        pause: 122,
        vitesse: 2.3,
        ecart: 196,
        phases: [
            ['moitie', 'note', 'onde', 'note'],
            ['serpent', 'note', 'moitie', 'note'],
            ['charge', 'note', 'boomerang', 'note', 'moitie', 'note'],
        ],
    },
};
/** À chaque phase, le boss accélère d'autant. */
export const ACCELERATION = 0.1;
