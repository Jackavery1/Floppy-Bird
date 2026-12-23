/* eslint max-lines: off -- des dessins, pas de la logique */
/**
 * Les boss : un objet de chaque monde, avalé par le Silence. Tous portent son regard, deux barres
 * de « pause ».
 */
import { bloc, contour, creer, disque, polygone, semer } from './pinceaux.js';

export const LARGEUR_BOSS = 116;
export const HAUTEUR_BOSS = 128;
const NOIR = '#050508';

function regard(c, x, y, h = 24, ecart = 26) {
    for (const cote of [-1, 1]) {
        const x0 = Math.round(x + (cote * ecart) / 2);
        bloc(c, '#6b5cff', x0 - 6, y, 12, h);
        bloc(c, '#efeaff', x0 - 4, y + 2, 8, h - 4);
    }
}

/** Ce que le Silence laisse déborder de l'objet. */
function encre(c, graine, y0, y1) {
    const des = semer(graine);
    for (let i = 0; i < 18; i++) disque(c, NOIR, des(12, 104), des(y0, y1), des(6, 12));
}

function dents(c, x, y, nombre, pas, h) {
    for (let i = 0; i < nombre; i++) {
        const a = x + i * pas;
        polygone(c, '#efeaff', [
            [a, y],
            [a + pas, y],
            [a + pas / 2, y + h],
        ]);
    }
}

/** @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
const PORTRAITS = {
    larsen(c) {
        encre(c, 5, 8, 26);
        bloc(c, NOIR, 8, 18, 100, 108);
        bloc(c, '#2a2134', 12, 22, 92, 100);
        bloc(c, '#c9a227', 17, 26, 82, 10);
        for (let i = 0; i < 6; i++) bloc(c, '#17131c', 23 + i * 13, 29, 4, 4);
        for (const x of [35, 81]) {
            disque(c, '#6b5d78', x, 62, 19);
            disque(c, '#0c0a10', x, 62, 17);
        }
        regard(c, 58, 50, 24, 46);
        bloc(c, '#0c0a10', 26, 90, 64, 24);
        dents(c, 26, 90, 8, 8, 9);
        dents(c, 26, 114, 8, 8, -9);
    },
    pilon(c) {
        contour(c, NOIR, '#9fb4b8', 44, 0, 28, 44);
        bloc(c, '#dcebed', 49, 0, 5, 44);
        encre(c, 8, 34, 48);
        contour(c, NOIR, '#c4542d', 8, 40, 100, 66);
        bloc(c, '#e98452', 13, 45, 90, 6);
        for (const x of [16, 92]) for (const y of [58, 92]) disque(c, '#5a2413', x + 4, y, 4);
        regard(c, 58, 60, 26, 34);
        contour(c, NOIR, '#5f7479', 2, 106, 112, 20);
        for (let i = 0; i < 9; i++) bloc(c, i % 2 ? '#f2b632' : '#1a262c', 5 + i * 12, 112, 11, 9);
    },
    fusion(c) {
        const des = semer(12);
        for (let i = 0; i < 26; i++) disque(c, '#ff6a1f', des(16, 100), des(26, 108), des(10, 18));
        for (let i = 0; i < 24; i++) disque(c, '#8c2f1b', des(24, 92), des(34, 104), des(8, 16));
        for (let i = 0; i < 14; i++) disque(c, '#2a1218', des(26, 90), des(36, 100), des(7, 13));
        for (let i = 0; i < 9; i++) disque(c, '#ffc93d', des(14, 102), des(16, 116), des(2, 4));
        polygone(c, '#ffc93d', [
            [34, 30],
            [44, 0],
            [54, 26],
            [64, 4],
            [74, 28],
        ]);
        disque(c, NOIR, 58, 66, 28);
        regard(c, 58, 52, 28, 28);
    },
    congere(c) {
        disque(c, '#7fb2d6', 58, 78, 49);
        disque(c, '#f2f9ff', 58, 76, 47);
        const des = semer(14);
        for (let i = 0; i < 16; i++) disque(c, '#cfe4f4', des(20, 96), des(84, 116), des(3, 7));
        for (const cote of [-1, 1]) {
            polygone(c, '#bfe3fa', [
                [58 + cote * 24, 36],
                [58 + cote * 42, 0],
                [58 + cote * 44, 48],
            ]);
        }
        encre(c, 3, 40, 50);
        disque(c, NOIR, 58, 66, 27);
        regard(c, 58, 52, 26, 28);
        bloc(c, NOIR, 34, 98, 48, 12);
        dents(c, 34, 98, 6, 8, 8);
    },
    abysse(c) {
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 13; j++) {
                const x = 14 + i * 22 + Math.round(6 * Math.sin(j * 0.6 + i));
                disque(c, '#5c1f45', x, 70 + j * 4, 8 - Math.floor(j / 3));
                if (j % 3 === 1) disque(c, '#ff9fc0', x - 3, 70 + j * 4, 2);
            }
        }
        disque(c, '#3b1230', 58, 46, 45);
        disque(c, '#8a2f63', 58, 45, 42);
        for (const [x, y] of [
            [30, 26],
            [84, 20],
            [72, 10],
        ])
            disque(c, '#b04a80', x, y, 5);
        disque(c, NOIR, 58, 52, 27);
        regard(c, 58, 38, 28, 28);
    },
    cantor(c) {
        [40, 22, 8, 0, 8, 22, 40].forEach((y, i) => {
            contour(c, '#5c3a10', '#d9a441', 6 + i * 15, y, 14, 84 - y);
            bloc(c, '#ffe59a', 9 + i * 15, y + 2, 3, 78 - y);
            bloc(c, NOIR, 10 + i * 15, y + 16, 7, 8);
        });
        encre(c, 6, 78, 92);
        contour(c, NOIR, '#3a2047', 4, 80, 108, 46);
        regard(c, 58, 84, 22, 30);
        for (let i = 0; i < 12; i++) bloc(c, i % 2 ? '#efeaff' : '#cfc6e6', 10 + i * 8, 111, 7, 12);
        for (const i of [1, 2, 4, 5, 6, 8, 9]) bloc(c, NOIR, 7 + i * 8, 111, 4, 7);
    },
    courtjus(c) {
        contour(c, NOIR, '#2c5a4c', 40, 58, 36, 68);
        for (let y = 62; y < 122; y += 9) {
            bloc(c, '#d9823b', 32, y, 52, 5);
            bloc(c, '#ffc58a', 32, y, 52, 1);
        }
        for (const [x, y] of [
            [4, 6],
            [104, 2],
            [0, 62],
            [112, 58],
        ]) {
            const milieu = [(x + 58) / 2 + 8, (y + 34) / 2 - 4];
            polygone(c, '#f4ffd0', [
                [58, 28],
                milieu,
                [x, y],
                [milieu[0] - 7, milieu[1] + 6],
                [58, 40],
            ]);
        }
        disque(c, '#0b1f1a', 58, 34, 33);
        disque(c, '#c9f26b', 58, 34, 31);
        disque(c, NOIR, 58, 36, 24);
        regard(c, 58, 24, 24, 24);
    },
    crotale(c) {
        for (let i = 0; i < 26; i++) {
            const x = 58 + 38 * Math.cos(i * 0.42);
            disque(c, i % 4 < 2 ? '#d9a066' : '#8f4a2a', Math.round(x), 122 - i * 2, 12);
        }
        for (const [y, sens] of [
            [44, -1],
            [62, 1],
        ]) {
            disque(c, '#3a0d12', 58, y, 38);
            disque(c, '#a8202f', 58, y, 36);
            bloc(c, '#3a0d12', 14, sens < 0 ? y + 6 : y - 44, 90, 38);
        }
        bloc(c, NOIR, 22, 42, 72, 24);
        dents(c, 24, 50, 9, 8, 7);
        dents(c, 24, 66, 9, 8, -7);
        regard(c, 58, 16, 22, 30);
        disque(c, '#ffd45a', 101, 52, 6);
    },
    grandpic(c) {
        polygone(c, '#c4283f', [
            [46, 26],
            [60, 0],
            [70, 18],
            [86, 4],
            [84, 30],
        ]);
        contour(c, NOIR, '#7a4a2a', 36, 22, 66, 100);
        for (let y = 30; y < 118; y += 16) bloc(c, '#5a3218', 78 + (y % 3) * 4, y, 14, 3);
        polygone(c, '#5c3a10', [
            [40, 58],
            [40, 88],
            [0, 74],
        ]);
        polygone(c, '#ffd45a', [
            [40, 61],
            [40, 73],
            [4, 73],
        ]);
        encre(c, 9, 40, 50);
        disque(c, NOIR, 62, 48, 23);
        regard(c, 60, 36, 24, 24);
        for (const y of [92, 104])
            polygone(c, '#c4283f', [
                [72, y],
                [112, y + 6],
                [72, y + 12],
            ]);
    },
    brume(c) {
        polygone(c, '#3b2417', [
            [4, 78],
            [112, 70],
            [98, 124],
            [22, 124],
        ]);
        for (const y of [90, 104]) bloc(c, '#5f3c25', 16, y, 86, 4);
        bloc(c, '#2b1a10', 54, 0, 6, 78);
        polygone(c, '#8fa3ad', [
            [60, 6],
            [108, 40],
            [60, 60],
        ]);
        polygone(c, '#b8c7ce', [
            [52, 14],
            [10, 52],
            [52, 64],
        ]);
        encre(c, 2, 72, 88);
        disque(c, '#a8772a', 30, 92, 24);
        disque(c, '#e0b04a', 30, 92, 21);
        disque(c, NOIR, 30, 92, 16);
        regard(c, 74, 80, 22, 26);
    },
    rideau(c) {
        contour(c, '#5c3a10', '#e0b04a', 0, 0, 116, 12);
        for (let x = 4; x < 112; x += 9) {
            bloc(c, '#5f1222', x, 12, 9, 104 + ((x * 5) % 9));
            bloc(c, '#a82a40', x, 12, 5, 102 + ((x * 5) % 9));
        }
        for (const x of [20, 96]) {
            bloc(c, '#e0b04a', x - 12, 70, 24, 5);
            disque(c, '#ffe59a', x, 74, 5);
        }
        disque(c, NOIR, 58, 60, 32);
        regard(c, 58, 40, 32, 32);
        dents(c, 38, 82, 5, 8, 7);
    },
    coucou(c) {
        polygone(c, '#4a2f1b', [
            [58, 0],
            [116, 46],
            [0, 46],
        ]);
        polygone(c, '#7a4f2c', [
            [58, 7],
            [102, 43],
            [14, 43],
        ]);
        contour(c, NOIR, '#6a4326', 12, 44, 92, 78);
        disque(c, '#3a2618', 58, 82, 33);
        disque(c, '#f3e2b0', 58, 82, 30);
        disque(c, NOIR, 58, 82, 22);
        regard(c, 58, 69, 26, 24);
        for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            disque(
                c,
                '#3a2618',
                Math.round(58 + 26 * Math.cos(angle)),
                Math.round(82 + 26 * Math.sin(angle)),
                1
            );
        }
        disque(c, NOIR, 58, 28, 10);
        polygone(c, '#ffab2e', [
            [52, 24],
            [52, 33],
            [32, 29],
        ]);
    },
    silence(c) {
        encre(c, 11, 14, 112);
        encre(c, 27, 14, 112);
        disque(c, NOIR, 58, 64, 50);
        regard(c, 58, 38, 52, 44);
    },
};

/** Ce que lance chaque boss, sur 26 pixels. @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
const PROJECTILES = {
    larsen(c) {
        for (const [couleur, r] of [
            ['#efeaff', 12],
            ['#15101f', 11],
            ['#3a2f55', 8],
            ['#15101f', 7],
            ['#ff2e4d', 4],
        ])
            disque(c, couleur, 13, 13, r);
        bloc(c, '#efeaff', 12, 12, 2, 2);
    },
    fusion(c) {
        disque(c, '#2a1218', 13, 13, 12);
        disque(c, '#ff6a1f', 13, 13, 10);
        disque(c, '#ffc93d', 12, 12, 6);
        disque(c, '#fff6cf', 11, 11, 2);
    },
    congere(c) {
        disque(c, '#3c78a8', 13, 13, 12);
        disque(c, '#f2f9ff', 13, 13, 10);
        disque(c, '#bfe3fa', 16, 16, 5);
        bloc(c, NOIR, 6, 9, 2, 6);
        bloc(c, NOIR, 11, 9, 2, 6);
    },
    abysse(c) {
        disque(c, '#2a0b20', 13, 13, 12);
        disque(c, '#b04a80', 13, 13, 10);
        disque(c, '#ffd0e0', 13, 13, 4);
        disque(c, '#8a2f63', 13, 13, 2);
    },
    courtjus(c) {
        polygone(c, '#0b1f1a', [
            [15, 0],
            [2, 15],
            [11, 15],
            [8, 26],
            [24, 9],
            [15, 9],
        ]);
        polygone(c, '#f4ffd0', [
            [14, 4],
            [6, 13],
            [14, 13],
            [12, 20],
            [20, 11],
            [12, 11],
        ]);
    },
    crotale(c) {
        disque(c, '#3a0d12', 13, 13, 12);
        disque(c, '#d9a066', 13, 13, 10);
        polygone(c, '#8f4a2a', [
            [13, 4],
            [21, 13],
            [13, 22],
            [5, 13],
        ]);
    },
    grandpic(c) {
        disque(c, '#2a140c', 13, 15, 10);
        disque(c, '#c9824a', 13, 15, 8);
        bloc(c, '#2a140c', 3, 4, 20, 8);
        bloc(c, '#7a4a2a', 5, 5, 16, 5);
        bloc(c, '#2a140c', 12, 0, 3, 5);
    },
    brume(c) {
        disque(c, '#14202b', 13, 4, 4);
        bloc(c, '#14202b', 11, 4, 4, 20);
        bloc(c, '#9fb2c2', 12, 6, 2, 17);
        bloc(c, '#14202b', 5, 9, 16, 4);
        polygone(c, '#14202b', [
            [0, 14],
            [6, 14],
            [13, 21],
            [20, 14],
            [26, 14],
            [13, 26],
        ]);
    },
    rideau(c) {
        disque(c, '#3b0a14', 13, 13, 12);
        disque(c, '#fff1dc', 13, 13, 10);
        polygone(c, '#3b0a14', [
            [5, 9],
            [11, 12],
            [5, 13],
        ]);
        polygone(c, '#3b0a14', [
            [21, 9],
            [15, 12],
            [21, 13],
        ]);
        bloc(c, '#3b0a14', 8, 18, 11, 2);
    },
    coucou(c) {
        for (let a = 0; a < 8; a++) {
            const angle = (a * Math.PI) / 4;
            disque(
                c,
                '#6a4a2c',
                Math.round(13 + 10 * Math.cos(angle)),
                Math.round(13 + 10 * Math.sin(angle)),
                3
            );
        }
        disque(c, '#b9822e', 13, 13, 10);
        disque(c, '#f0c052', 13, 13, 8);
        disque(c, '#3a2618', 13, 13, 3);
    },
    silence(c) {
        disque(c, '#6b5cff', 13, 13, 12);
        disque(c, NOIR, 13, 13, 11);
        bloc(c, '#efeaff', 7, 7, 4, 12);
        bloc(c, '#efeaff', 15, 7, 4, 12);
    },
};

/** @param {string} boss */
export const cleProjectile = (boss) => `lg-tir-${boss in PROJECTILES ? boss : 'larsen'}`;

/** @param {any} scene */
export function creerBoss(scene) {
    for (const [nom, dessiner] of Object.entries(PORTRAITS))
        creer(scene, `lg-boss-${nom}`, LARGEUR_BOSS, HAUTEUR_BOSS, dessiner);
    for (const [nom, dessiner] of Object.entries(PROJECTILES))
        creer(scene, `lg-tir-${nom}`, 26, 26, dessiner);
}
