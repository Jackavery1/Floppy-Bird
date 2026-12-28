/* eslint max-lines: off -- des hauteurs d'obstacles, rien d'autre */
/**
 * Les troisième, quatrième et cinquième niveaux de chaque monde. Chacun repose sur une idée.
 * Les hauteurs viennent d'un vol simulé avec la façon de voler du personnage : tout se franchit,
 * dans les trois difficultés, et les tests le vérifient.
 */
import { t } from '../i18n.js';

const suite = (id, titre, musique, reglages) => ({
    id,
    type: 'parcours',
    titre,
    monde: id.split('-')[0],
    musique,
    ...reglages,
});

/** @type {Readonly<Record<string, readonly import('./niveaux.js').Niveau[]>>} */
export const SUITE = Object.freeze({
    riffbec: [
        suite('riffbec-3', t('Les balances'), 'jeu', {
            vitesse: 2.4,
            piege: { type: 'disques', tous: 180, vitesse: 3.2, dessin: 'larsen' },
            sections: [
                {
                    melodie: true,
                    espacement: 64,
                    notesPar: 1,
                    passages: [
                        126, 104, 126, 107, 123, 179, 225, 250, 272, 288, 240, 183, 160, 185, 164,
                        165, 89, 59, 72, 61, 115, 232, 223, 201, 225, 242, 261, 285, 281, 287, 294,
                        261, 268, 274, 267, 250, 150, 92, 99, 105, 97, 113, 90, 115, 94, 222, 365,
                        344, 321, 346, 324, 348, 327, 305, 329, 280, 177, 102, 79, 100,
                    ],
                },
            ],
        }),
        suite('riffbec-4', t('Panne de courant'), 'jeu', {
            vitesse: 2.2,
            noir: true,
            sections: [
                {
                    ecart: 158,
                    espacement: 200,
                    passages: [105, 274, 173, 101, 199, 291, 273, 80, 102, 315, 334, 98, 115, 66],
                },
            ],
        }),
        suite('riffbec-5', t('Le grand soir'), 'hardcore', {
            vitesse: 2.6,
            sections: [
                {
                    ecart: 140,
                    espacement: 196,
                    balancement: 20,
                    passages: [114, 236, 162, 64, 225, 285],
                },
                { ecart: 128, espacement: 210, deux: 190, passages: [263, 85, 91, 314, 325, 97] },
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 168,
                    passages: [
                        100, 119, 112, 103, 115, 116, 78, 68, 68, 88, 93, 112, 124, 133, 116, 111,
                        182, 198, 228, 221, 256, 249, 284, 271, 252, 232,
                    ],
                },
            ],
        }),
    ],
    boulonbat: [
        suite('boulonbat-3', t('Les pistons'), 'hardcore', {
            vitesse: 2.3,
            sections: [
                {
                    blocs: true,
                    ecart: 96,
                    espacement: 220,
                    balancement: 34,
                    rythme: 0.04,
                    passages: [
                        196, 329, 103, 158, 310, 168, 326, 175, 333, 109, 308, 235, 201, 141,
                    ],
                },
            ],
        }),
        suite('boulonbat-4', t('Le tapis roulant'), 'defi', {
            vitesse: 2,
            course: 0.7,
            sections: [
                {
                    ecart: 172,
                    espacement: 214,
                    passages: [
                        70, 183, 235, 288, 173, 303, 191, 324, 215, 224, 202, 89, 70, 335, 270, 79,
                    ],
                },
            ],
        }),
        suite('boulonbat-5', t('Les heures sup'), 'hardcore', {
            vitesse: 2.4,
            piege: { type: 'enclumes', tous: 320, vitesse: 2.6, dessin: 'pilon' },
            sections: [
                {
                    ecart: 190,
                    espacement: 214,
                    pulsation: 0.26,
                    rythme: 0.05,
                    passages: [79, 196, 248, 305, 189, 317],
                },
                {
                    ecart: 168,
                    espacement: 210,
                    balancement: 26,
                    rythme: 0.045,
                    passages: [191, 319, 204, 257, 184, 72, 90],
                },
            ],
        }),
    ],
    escarbille: [
        suite('escarbille-3', t('Pluie de braises'), 'defi', {
            vitesse: 2.4,
            piege: { type: 'bombes', tous: 150, vitesse: 3, dessin: 'fusion' },
            sections: [
                {
                    ecart: 146,
                    espacement: 214,
                    passages: [
                        279, 163, 122, 240, 264, 162, 232, 270, 172, 178, 332, 348, 145, 250,
                    ],
                },
            ],
        }),
        suite('escarbille-4', t('Les courants chauds'), 'jeu', {
            vitesse: 2.4,
            courants: { tous: 340, large: 170, force: 1.2 },
            sections: [
                {
                    ecart: 138,
                    espacement: 180,
                    passages: [
                        264, 139, 128, 306, 238, 155, 243, 255, 127, 173, 356, 347, 106, 229, 209,
                        221,
                    ],
                },
            ],
        }),
        suite('escarbille-5', t('Le cratère'), 'hardcore', {
            vitesse: 2.6,
            sections: [
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 160,
                    passages: [
                        274, 278, 276, 277, 281, 256, 204, 164, 162, 169, 143, 112, 115, 119, 115,
                        113, 132, 175, 221, 267, 304, 297, 261, 255, 263, 239, 193, 169, 159, 168,
                    ],
                },
                {
                    ecart: 120,
                    espacement: 172,
                    balancement: 14,
                    passages: [232, 259, 163, 175, 311, 336, 204],
                },
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 148,
                    passages: [
                        256, 294, 283, 290, 296, 279, 233, 181, 157, 146, 162, 197, 217, 216, 212,
                        240, 285, 326, 348, 350, 332, 310, 318, 326, 317, 323,
                    ],
                },
            ],
        }),
    ],
    hurlotte: [
        suite('hurlotte-3', t('La grotte'), 'jeu', {
            vitesse: 2.2,
            sections: [
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 240,
                    passages: [
                        278, 293, 256, 297, 298, 234, 161, 131, 131, 115, 143, 207, 221, 220, 210,
                        260, 241, 257, 245, 217, 273, 281, 303, 303, 314, 289, 223, 171, 164, 145,
                        184, 174, 169, 215, 186, 212, 285, 281, 281, 295, 282, 235, 239, 236, 223,
                        176, 124, 115, 75, 79, 180, 268, 250, 251, 233, 203, 156, 145, 143, 163,
                        143, 187, 292, 300, 290, 292,
                    ],
                },
            ],
        }),
        suite('hurlotte-4', t('Nuit polaire'), 'defi', {
            vitesse: 2.1,
            noir: true,
            sections: [
                {
                    ecart: 164,
                    espacement: 208,
                    passages: [213, 164, 233, 172, 153, 96, 80, 306, 93, 132, 326, 205, 266],
                },
            ],
        }),
        suite('hurlotte-5', t('Le sommet'), 'hardcore', {
            vitesse: 2.4,
            sections: [
                {
                    ecart: 156,
                    espacement: 204,
                    balancement: 22,
                    passages: [213, 143, 216, 178, 106, 99, 80],
                },
                {
                    ecart: 140,
                    espacement: 214,
                    deux: 196,
                    passages: [345, 99, 129, 316, 206, 274, 299],
                },
            ],
        }),
    ],
    grondin: [
        suite('grondin-3', t('Le courant'), 'jeu', {
            vitesse: 2.1,
            courants: { tous: 300, large: 160, force: 1.4 },
            sections: [
                {
                    ecart: 146,
                    espacement: 194,
                    passages: [
                        329, 225, 334, 237, 161, 169, 135, 319, 226, 269, 149, 157, 322, 184,
                    ],
                },
            ],
        }),
        suite('grondin-4', t('Les abysses'), 'defi', {
            vitesse: 2,
            noir: true,
            sections: [
                {
                    ecart: 148,
                    espacement: 196,
                    balancement: 10,
                    passages: [316, 202, 353, 223, 197, 160, 117, 333, 215, 251, 165, 147, 330],
                },
            ],
        }),
        suite('grondin-5', t('Le grand fond'), 'hardcore', {
            vitesse: 2.3,
            sections: [
                {
                    blocs: true,
                    ecart: 84,
                    espacement: 166,
                    balancement: 30,
                    passages: [227, 348, 218, 381, 307, 293, 257],
                },
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 164,
                    passages: [
                        350, 309, 342, 337, 337, 368, 330, 266, 210, 236, 238, 232, 266, 242, 269,
                        272, 222, 159, 167, 187, 141, 119, 153, 123,
                    ],
                },
                {
                    ecart: 134,
                    espacement: 190,
                    balancement: 16,
                    passages: [336, 191, 240, 306, 184, 284],
                },
            ],
        }),
    ],
    orguepe: [
        suite('orguepe-3', t('Le contrepoint'), 'defi', {
            vitesse: 2.6,
            sections: [
                {
                    ecart: 92,
                    espacement: 186,
                    deux: 170,
                    passages: [
                        218, 122, 146, 308, 266, 290, 139, 266, 194, 266, 362, 290, 338, 314, 314,
                        170, 266, 242,
                    ],
                },
            ],
        }),
        suite('orguepe-4', t('La soufflerie'), 'hardcore', {
            vitesse: 2.6,
            sections: [
                {
                    ecart: 140,
                    espacement: 184,
                    pulsation: 0.34,
                    rythme: 0.05,
                    passages: [
                        218, 122, 146, 301, 266, 290, 146, 265, 194, 266, 362, 290, 338, 314, 314,
                        155, 260,
                    ],
                },
            ],
        }),
        suite('orguepe-5', t('Toccata'), 'hardcore', {
            vitesse: 2.4,
            course: 0.35,
            sections: [
                { ecart: 104, espacement: 176, passages: [338, 266, 362, 218, 170, 218, 170] },
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 138,
                    passages: [
                        194, 194, 194, 194, 194, 229, 275, 290, 290, 290, 313, 314, 314, 314, 314,
                        290, 244, 200, 194, 194, 209, 254, 266, 266, 266, 260, 223, 218, 218, 218,
                    ],
                },
                {
                    ecart: 106,
                    espacement: 176,
                    balancement: 12,
                    passages: [362, 266, 242, 194, 314, 362, 266],
                },
            ],
        }),
    ],
    theremite: [
        suite('theremite-3', t('Le labyrinthe'), 'defi', {
            vitesse: 2.6,
            sections: [
                {
                    ecart: 136,
                    espacement: 112,
                    passages: [
                        273, 133, 119, 290, 247, 279, 321, 232, 245, 114, 240, 240, 130, 223, 353,
                        310, 344, 311, 166, 204, 256, 331, 340, 212, 105, 263, 224, 322,
                    ],
                },
            ],
        }),
        suite('theremite-4', t('Court-circuit'), 'hardcore', {
            vitesse: 2.6,
            piege: { type: 'rayon', tous: 170, vitesse: 3, dessin: 'courtjus' },
            sections: [
                {
                    melodie: true,
                    espacement: 64,
                    notesPar: 1,
                    passages: [
                        273, 273, 273, 273, 273, 211, 130, 116, 115, 115, 117, 119, 119, 119, 119,
                        206, 321, 348, 349, 349, 301, 248, 243, 243, 243, 261, 280, 281, 281, 281,
                        300, 321, 322, 322, 322, 275, 224, 221, 221, 221, 234, 246, 246, 246, 246,
                        185, 112, 103, 103, 103, 178, 269, 281, 281, 281, 257, 239, 238, 238, 238,
                        179, 111,
                    ],
                },
            ],
        }),
        suite('theremite-5', t('L’expérience'), 'hardcore', {
            vitesse: 2.8,
            course: 0.3,
            sections: [
                {
                    espacement: 44,
                    notesTous: 3,
                    notesPar: 1,
                    ecart: 142,
                    passages: [
                        228, 228, 228, 228, 228, 261, 303, 310, 311, 311, 295, 276, 274, 274, 274,
                        263, 254, 252, 252, 252, 255, 259, 259, 259, 259, 299, 354, 367, 369, 369,
                        342, 298, 284, 282,
                    ],
                },
                {
                    ecart: 112,
                    espacement: 160,
                    balancement: 34,
                    rythme: 0.045,
                    passages: [347, 170, 194, 283, 218, 311, 346, 355, 266],
                },
            ],
        }),
    ],
    accordillo: [
        suite('accordillo-3', t('Le mirage'), 'jeu', {
            vitesse: 2.4,
            sections: [
                {
                    ecart: 214,
                    espacement: 230,
                    deux: 232,
                    passages: [274, 306, 363, 393, 324, 366, 258, 375, 350, 375, 349, 356, 240],
                },
            ],
        }),
        suite('accordillo-4', t('La tempête de sable'), 'defi', {
            vitesse: 2.4,
            elan: 0.32,
            sections: [
                {
                    ecart: 192,
                    espacement: 236,
                    passages: [271, 390, 248, 386, 390, 273, 390, 372, 390, 260, 383, 270, 293],
                },
            ],
        }),
        suite('accordillo-5', t('La cavale'), 'hardcore', {
            vitesse: 2.4,
            course: 0.3,
            sections: [
                {
                    blocs: true,
                    ecart: 86,
                    espacement: 226,
                    passages: [165, 140, 214, 139, 252, 134],
                },
                { ecart: 186, espacement: 234, passages: [330, 393, 393, 325, 328, 356, 373] },
            ],
        }),
    ],
    xylofaon: [
        suite('xylofaon-3', t('Le glissando'), 'jeu', {
            vitesse: 2.3,
            piege: { type: 'plumes', tous: 230, vitesse: 2.6, dessin: 'grandpic' },
            sections: [
                {
                    melodie: true,
                    espacement: 64,
                    notesPar: 1,
                    passages: [
                        313, 318, 318, 305, 318, 249, 175, 165, 187, 159, 173, 223, 258, 262, 268,
                        273, 315, 312, 318, 318, 249, 218, 203, 218, 218, 204, 218, 218, 217, 218,
                        223, 223, 223, 223, 223, 265, 262, 268, 268, 268, 235, 218, 209, 218, 218,
                        218, 244, 279, 323, 323, 210, 107, 118, 118, 101, 129, 173, 223,
                    ],
                },
            ],
        }),
        suite('xylofaon-4', t('Les branches'), 'defi', {
            vitesse: 2.2,
            sections: [
                {
                    blocs: true,
                    ecart: 110,
                    espacement: 178,
                    passages: [
                        213, 271, 162, 213, 301, 296, 333, 163, 295, 213, 223, 283, 191, 163, 163,
                        259,
                    ],
                },
            ],
        }),
        suite('xylofaon-5', t('Le grand arpège'), 'hardcore', {
            vitesse: 2.3,
            sections: [
                { ecart: 112, espacement: 178, passages: [313, 153, 258, 315, 218, 218, 221] },
                {
                    ecart: 118,
                    espacement: 196,
                    deux: 180,
                    passages: [268, 215, 323, 118, 173, 321],
                },
                {
                    ecart: 142,
                    espacement: 184,
                    pulsation: 0.28,
                    rythme: 0.045,
                    passages: [272, 267, 359, 218, 277, 315],
                },
            ],
        }),
    ],
    cornemouette: [
        suite('cornemouette-3', t('Les ascendances'), 'jeu', {
            vitesse: 2.2,
            courants: { tous: 360, large: 180, force: 1.2 },
            sections: [
                {
                    ecart: 172,
                    espacement: 216,
                    passages: [200, 249, 182, 310, 219, 187, 158, 244, 138, 206, 190, 147, 133],
                },
            ],
        }),
        suite('cornemouette-4', t('Le banc de brume'), 'defi', {
            vitesse: 2,
            noir: true,
            sections: [
                {
                    ecart: 174,
                    espacement: 220,
                    passages: [292, 368, 197, 209, 311, 184, 210, 269, 147, 316, 213, 202],
                },
            ],
        }),
        suite('cornemouette-5', t('Le gros temps'), 'hardcore', {
            vitesse: 2.3,
            elan: 0.28,
            piege: { type: 'boomerang', tous: 260, vitesse: 3, dessin: 'brume' },
            sections: [
                {
                    ecart: 176,
                    espacement: 226,
                    balancement: 16,
                    passages: [277, 329, 128, 281, 331, 231, 212, 273, 210, 209, 213, 200, 165],
                },
            ],
        }),
    ],
    contrebasset: [
        suite('contrebasset-3', t('La trappe'), 'jeu', {
            vitesse: 2.5,
            sections: [
                {
                    ecart: 206,
                    espacement: 216,
                    pulsation: 0.24,
                    rythme: 0.045,
                    passages: [
                        180, 212, 180, 279, 227, 202, 160, 257, 127, 237, 213, 138, 127, 357, 235,
                    ],
                },
            ],
        }),
        suite('contrebasset-4', t('Les coulisses'), 'defi', {
            vitesse: 2.3,
            noir: true,
            sections: [
                {
                    ecart: 190,
                    espacement: 222,
                    passages: [180, 213, 180, 268, 221, 178, 164, 251, 128, 223, 239, 126, 126],
                },
            ],
        }),
        suite('contrebasset-5', t('La première'), 'hardcore', {
            vitesse: 2.6,
            sections: [
                {
                    blocs: true,
                    ecart: 120,
                    espacement: 220,
                    passages: [287, 320, 286, 170, 335, 303],
                },
                {
                    ecart: 178,
                    espacement: 216,
                    deux: 210,
                    passages: [153, 251, 114, 222, 246, 133],
                },
                {
                    ecart: 180,
                    espacement: 210,
                    balancement: 16,
                    passages: [127, 357, 227, 226, 158],
                },
            ],
        }),
    ],
    metrognome: [
        suite('metrognome-3', t('Les rouages'), 'defi', {
            vitesse: 2.3,
            sections: [
                {
                    blocs: true,
                    ecart: 104,
                    espacement: 214,
                    passages: [
                        210, 210, 260, 260, 260, 260, 260, 260, 260, 260, 260, 260, 260, 260,
                    ],
                },
            ],
        }),
        suite('metrognome-4', t('Le contretemps'), 'defi', {
            vitesse: 2.3,
            sections: [
                {
                    ecart: 152,
                    espacement: 228,
                    deux: 200,
                    passages: [292, 292, 342, 342, 342, 342, 342, 342, 342, 342, 342, 342, 342],
                },
            ],
        }),
        suite('metrognome-5', t('Minuit'), 'hardcore', {
            vitesse: 2.3,
            course: 0.25,
            sections: [
                {
                    ecart: 166,
                    espacement: 230,
                    balancement: 12,
                    passages: [292, 292, 342, 342, 342, 342],
                },
                { blocs: true, ecart: 100, espacement: 216, passages: [262, 262, 262, 262, 262] },
                { ecart: 158, espacement: 228, passages: [342, 342, 342, 342] },
            ],
        }),
    ],
});
