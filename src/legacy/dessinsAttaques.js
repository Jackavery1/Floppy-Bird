/* eslint max-lines: off -- des dessins, pas de la logique */
/** Ce que lancent les boss, en plus des projectiles de `dessinsBoss.js`. */
import { bloc, creer, disque, polygone } from './pinceaux.js';

const NOIR = '#14091f';

/** Taille du dessin, puis le dessin. @type {Record<string, [number, (c: CanvasRenderingContext2D) => void]>} */
const OBJETS = {
    enclume: [
        30,
        (c) => {
            bloc(c, NOIR, 0, 4, 30, 11);
            bloc(c, NOIR, 9, 13, 12, 8);
            bloc(c, NOIR, 4, 20, 22, 8);
            bloc(c, '#7f949b', 2, 6, 26, 7);
            bloc(c, '#c3d2d6', 2, 6, 26, 2);
            bloc(c, '#5f7479', 11, 13, 8, 8);
            bloc(c, '#7f949b', 6, 22, 18, 4);
        },
    ],
    meteore: [
        52,
        (c) => {
            polygone(c, '#ff6a1f', [
                [52, 0],
                [50, 26],
                [26, 50],
                [8, 20],
            ]);
            polygone(c, '#ffc93d', [
                [46, 6],
                [42, 26],
                [26, 42],
                [14, 20],
            ]);
            disque(c, '#2a1218', 22, 30, 20);
            disque(c, '#5a2a30', 22, 30, 17);
            disque(c, '#2a1218', 16, 25, 5);
            disque(c, '#2a1218', 28, 36, 4);
            bloc(c, '#ff8a3d', 18, 38, 6, 2);
            bloc(c, '#ff8a3d', 29, 24, 5, 2);
        },
    ],
    boule: [
        64,
        (c) => {
            disque(c, '#3c78a8', 32, 32, 31);
            disque(c, '#f2f9ff', 32, 32, 28);
            disque(c, '#cfe6f7', 40, 40, 16);
            disque(c, '#f2f9ff', 36, 36, 14);
            disque(c, '#a9cfe8', 18, 20, 5);
            disque(c, '#a9cfe8', 44, 18, 3);
            polygone(c, '#5b4030', [
                [8, 40],
                [20, 46],
                [18, 50],
                [6, 44],
            ]);
        },
    ],
    flocon: [
        24,
        (c) => {
            for (const [x, y, l, h] of [
                [10, 0, 4, 24],
                [0, 10, 24, 4],
            ])
                bloc(c, '#3c78a8', x, y, l, h);
            for (let i = 3; i < 21; i++) {
                bloc(c, '#dff1ff', i, i, 3, 3);
                bloc(c, '#dff1ff', i, 21 - i, 3, 3);
            }
            bloc(c, '#ffffff', 11, 1, 2, 22);
            bloc(c, '#ffffff', 1, 11, 22, 2);
        },
    ],
    bulle: [
        30,
        (c) => {
            disque(c, '#dff9ff', 15, 15, 14);
            disque(c, '#2f7f9a', 15, 15, 12);
            disque(c, '#59b7cf', 17, 18, 8);
            disque(c, '#ffffff', 10, 9, 3);
            bloc(c, '#ff4d6d', 14, 14, 3, 6);
            bloc(c, '#ff4d6d', 11, 17, 9, 2);
        },
    ],
    noire: [
        26,
        (c) => {
            const trace = (couleur, d) => {
                polygone(c, couleur, [
                    [2 - d, 20],
                    [8, 14 - d],
                    [15 + d, 16],
                    [14 + d, 22 + d],
                    [6, 25 + d],
                ]);
                bloc(c, couleur, 13 - d, 1 - d, 3 + 2 * d, 18);
                polygone(c, couleur, [
                    [14, 1 - d],
                    [24 + d, 8],
                    [23 + d, 14 + d],
                    [14, 7 + d],
                ]);
            };
            trace('#ffffff', 1);
            trace('#8a2be2', 0);
        },
    ],
    etincelle: [
        22,
        (c) => {
            polygone(c, '#0b1f1a', [
                [11, 0],
                [14, 8],
                [22, 11],
                [14, 14],
                [11, 22],
                [8, 14],
                [0, 11],
                [8, 8],
            ]);
            polygone(c, '#c9f26b', [
                [11, 2],
                [13, 9],
                [20, 11],
                [13, 13],
                [11, 20],
                [9, 13],
                [2, 11],
                [9, 9],
            ]);
            disque(c, '#ffffff', 11, 11, 2);
        },
    ],
    plume: [
        28,
        (c) => {
            polygone(c, '#2a140c', [
                [2, 27],
                [5, 12],
                [18, 0],
                [27, 1],
                [26, 10],
                [15, 22],
            ]);
            polygone(c, '#c0392b', [
                [6, 22],
                [8, 13],
                [18, 3],
                [25, 3],
                [23, 9],
                [14, 19],
            ]);
            for (let i = 0; i < 20; i++) bloc(c, '#ffd9a0', 4 + i, 24 - i, 2, 1);
        },
    ],
    masque: [
        34,
        (c) => {
            disque(c, '#3b0a14', 17, 15, 15);
            bloc(c, '#3b0a14', 6, 15, 23, 14);
            disque(c, '#fff1dc', 17, 15, 13);
            bloc(c, '#fff1dc', 8, 15, 19, 12);
            for (const x of [8, 20]) {
                bloc(c, '#3b0a14', x, 12, 6, 4);
                bloc(c, '#3b0a14', x + (x === 8 ? 0 : 4), 10, 2, 3);
            }
            bloc(c, '#3b0a14', 10, 22, 14, 3);
            bloc(c, '#3b0a14', 9, 24, 2, 3);
            bloc(c, '#3b0a14', 23, 24, 2, 3);
            bloc(c, '#c0283e', 5, 17, 4, 3);
            bloc(c, '#c0283e', 25, 17, 4, 3);
        },
    ],
    engrenage: [
        96,
        (c) => {
            for (let a = 0; a < 10; a++) {
                const angle = (a * Math.PI) / 5;
                const [x, y] = [48 + 40 * Math.cos(angle), 48 + 40 * Math.sin(angle)];
                disque(c, '#3a2618', Math.round(x), Math.round(y), 8);
                disque(c, '#b9822e', Math.round(x), Math.round(y), 6);
            }
            disque(c, '#3a2618', 48, 48, 40);
            disque(c, '#b9822e', 48, 48, 38);
            disque(c, '#f0c052', 48, 48, 33);
            disque(c, '#b9822e', 48, 48, 28);
            for (const [x, y, l, h] of [
                [44, 22, 8, 52],
                [22, 44, 52, 8],
            ])
                bloc(c, '#f0c052', x, y, l, h);
            disque(c, '#3a2618', 48, 48, 9);
        },
    ],
    oisillon: [
        26,
        (c) => {
            disque(c, '#3a2618', 14, 13, 11);
            disque(c, '#5fb7d6', 14, 13, 9);
            disque(c, '#dff4fb', 14, 17, 5);
            polygone(c, '#3a2618', [
                [0, 13],
                [7, 8],
                [7, 18],
            ]);
            polygone(c, '#ffab2e', [
                [2, 13],
                [7, 10],
                [7, 16],
            ]);
            disque(c, '#ffffff', 10, 9, 2);
            bloc(c, NOIR, 9, 9, 2, 2);
            polygone(c, '#2f7f9a', [
                [14, 10],
                [25, 6],
                [20, 16],
            ]);
        },
    ],
};

/** Côté du dessin, pour le mettre à l'échelle de ce qui touche vraiment. */
export const coteDe = (forme) => OBJETS[forme][0];

/** @param {any} scene */
export function creerObjetsAttaques(scene) {
    for (const [nom, [cote, dessiner]] of Object.entries(OBJETS))
        creer(scene, `lg-objet-${nom}`, cote, cote, dessiner);
}
