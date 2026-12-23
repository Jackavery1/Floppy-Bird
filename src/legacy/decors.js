/* eslint max-lines: off -- des dessins et des plans, pas de la logique */
/** Un décor par monde, en couleur et éteint. */
import { bloc, contour, creer, disque, H, L, polygone, semer } from './pinceaux.js';
import { SOL_Y } from './vols.js';

function bandes(c, couleurs) {
    const h = Math.ceil(H / couleurs.length);
    couleurs.forEach((couleur, i) => bloc(c, couleur, 0, i * h, L, h));
}

function relief(c, couleur, base, amplitude, periode, decalage = 0) {
    for (let x = 0; x < L; x++) {
        const onde = Math.sin(x / periode + decalage) + 0.4 * Math.sin((x / periode) * 2.7);
        bloc(c, couleur, x, Math.round(base + amplitude * onde), 1, H);
    }
}

function foule(c, couleur, y) {
    for (let x = 0; x < L; x += 18) {
        disque(c, couleur, x + 8, y + ((x * 7) % 9), 6);
        bloc(c, couleur, x, y + 6 + ((x * 7) % 9), 17, 60);
        if (x % 4) {
            bloc(c, couleur, x + 14, y - 14 + ((x * 5) % 8), 3, 26);
            bloc(c, couleur, x + 12, y - 18 + ((x * 5) % 8), 2, 5);
            bloc(c, couleur, x + 17, y - 18 + ((x * 5) % 8), 2, 5);
        }
    }
}

function vitrail(c, x, y, rayon) {
    const couleurs = ['#d63a4a', '#f2b632', '#3aa0d6', '#7a4fd0', '#3fbf7f', '#f27a32'];
    disque(c, '#120a1a', x, y, rayon + 3);
    for (let dy = -rayon; dy <= rayon; dy++) {
        for (let dx = -rayon; dx <= rayon; dx++) {
            const loin = Math.hypot(dx, dy);
            if (loin > rayon) continue;
            const part = ((Math.atan2(dy, dx) / Math.PI + 1) * 6) % 12;
            const plomb = part % 1 < 0.08 || Math.abs(loin - rayon * 0.55) < 1.2;
            const couleur = couleurs[(Math.floor(part) + (loin > rayon * 0.55 ? 0 : 2)) % 6];
            bloc(c, plomb ? '#120a1a' : couleur, x + dx, y + dy, 1, 1);
        }
    }
    disque(c, '#ffe9a8', x, y, Math.round(rayon * 0.2));
}

/** @type {Record<string, { sol: string, bord: string, dessiner: (c: CanvasRenderingContext2D) => void }>} */
const DECORS = {
    riffbec: {
        sol: '#1c1420',
        bord: '#ff4d6d',
        dessiner(c) {
            bandes(c, ['#1a0d2b', '#2a123d', '#431848', '#661f50', '#8c2c4f']);
            for (const [x, couleur] of [
                [40, '#ffd166'],
                [150, '#ff4d6d'],
                [250, '#7f6bbd'],
            ]) {
                c.globalAlpha = 0.16;
                polygone(c, couleur, [
                    [x, 0],
                    [x + 10, 0],
                    [x + 62, SOL_Y],
                    [x - 52, SOL_Y],
                ]);
                c.globalAlpha = 1;
                contour(c, '#0b0710', couleur, x - 3, 0, 16, 9);
            }
            bloc(c, '#120818', 0, 18, L, 4);
            foule(c, '#2a0f2e', 408);
            foule(c, '#120818', 436);
        },
    },
    boulonbat: {
        sol: '#2b2b2f',
        bord: '#f2b632',
        dessiner(c) {
            bandes(c, ['#0f2027', '#173038', '#204149', '#2b555d', '#3a6d74']);
            for (let i = 0; i < 6; i++) {
                const h = 110 + ((i * 53) % 90);
                bloc(c, '#12262d', i * 52, SOL_Y - h, 38, h);
                bloc(c, '#12262d', i * 52 + 12, SOL_Y - h - 34, 10, 34);
                for (let y = 14; y < h - 10; y += 22)
                    bloc(c, '#e8a33d', i * 52 + 7, SOL_Y - h + y, 7, 8);
            }
            for (const [x, y, r] of [
                [60, 120, 34],
                [214, 170, 24],
            ]) {
                disque(c, '#1b3840', x, y, r);
                for (let a = 0; a < 8; a++) {
                    const angle = (a * Math.PI) / 4;
                    disque(
                        c,
                        '#1b3840',
                        Math.round(x + r * Math.cos(angle)),
                        Math.round(y + r * Math.sin(angle)),
                        6
                    );
                }
                disque(c, '#204149', x, y, Math.round(r * 0.45));
            }
        },
    },
    escarbille: {
        sol: '#1a0d12',
        bord: '#ff6a1f',
        dessiner(c) {
            bandes(c, ['#140c1c', '#241222', '#411a25', '#74251f', '#a83a1c']);
            polygone(c, '#1c0e17', [
                [-20, SOL_Y],
                [84, 250],
                [116, 264],
                [140, 252],
                [260, SOL_Y],
            ]);
            polygone(c, '#ff6a1f', [
                [92, 254],
                [116, 264],
                [134, 255],
                [128, 330],
                [146, 420],
                [150, SOL_Y],
                [96, SOL_Y],
                [112, 390],
                [104, 310],
            ]);
            polygone(c, '#ffc93d', [
                [106, 260],
                [118, 265],
                [118, 330],
                [130, 420],
                [130, SOL_Y],
                [114, SOL_Y],
                [120, 400],
                [112, 320],
            ]);
            relief(c, '#120910', 440, 8, 24, 1);
        },
    },
    hurlotte: {
        sol: '#dcebf5',
        bord: '#ffffff',
        dessiner(c) {
            bandes(c, ['#0a1024', '#101c3a', '#1a3054', '#2c4c74', '#4d7698']);
            disque(c, '#dfeaf5', 64, 88, 26);
            disque(c, '#b9cbdc', 55, 80, 5);
            disque(c, '#c9d8e6', 72, 97, 3);
            const des = semer(9);
            for (const [couleur, haut] of [
                ['#1b3557', 170],
                ['#0b1830', 110],
            ]) {
                for (let x = -10; x < L; x += 24) {
                    const h = haut + des(-24, 30);
                    for (let e = 0; e < 5; e++) {
                        const y = SOL_Y - h + (e * h) / 6;
                        polygone(c, couleur, [
                            [x + 14, y],
                            [x - 2, y + h / 3],
                            [x + 30, y + h / 3],
                        ]);
                    }
                }
            }
        },
    },
    grondin: {
        sol: '#12202c',
        bord: '#3b5a68',
        dessiner(c) {
            bandes(c, ['#23687f', '#195468', '#123f54', '#0c2c40', '#08202f']);
            c.globalAlpha = 0.09;
            for (const x of [30, 120, 220])
                polygone(c, '#9fe8ff', [
                    [x, 0],
                    [x + 30, 0],
                    [x - 30, H],
                    [x - 100, H],
                ]);
            c.globalAlpha = 1;
            polygone(c, '#04101c', [
                [20, SOL_Y],
                [0, 380],
                [60, 398],
                [150, 388],
                [226, 372],
                [196, SOL_Y],
            ]);
            for (const x of [48, 88, 128, 168]) disque(c, '#195468', x, 420, 6);
            polygone(c, '#04101c', [
                [96, 392],
                [112, 268],
                [118, 268],
                [106, 392],
            ]);
            polygone(c, '#04101c', [
                [78, 300],
                [142, 310],
                [142, 314],
                [78, 304],
            ]);
        },
    },
    orguepe: {
        sol: '#2a1a30',
        bord: '#d9a441',
        dessiner(c) {
            bandes(c, ['#1a1026', '#281737', '#3a2047', '#4d2a50', '#643854']);
            vitrail(c, 144, 128, 58);
            c.globalAlpha = 0.12;
            polygone(c, '#ffe9a8', [
                [100, 186],
                [188, 186],
                [270, SOL_Y],
                [60, SOL_Y],
            ]);
            c.globalAlpha = 1;
            for (const x of [6, 262]) {
                bloc(c, '#170d20', x, 0, 20, SOL_Y);
                bloc(c, '#170d20', x - 5, SOL_Y - 16, 30, 16);
                bloc(c, '#2c1a3a', x + 3, 0, 3, SOL_Y - 16);
            }
        },
    },
    theremite: {
        sol: '#10201c',
        bord: '#c9f26b',
        dessiner(c) {
            bandes(c, ['#0c1a1c', '#10262a', '#153638', '#1c4a48', '#256058']);
            for (let y = 60; y < 420; y += 90) {
                bloc(c, '#0a1517', 0, y + 40, L, 6);
                for (let x = 12 + (y % 40); x < L; x += 48) {
                    const teinte = ['#7a4fd0', '#3fbf7f', '#d6502e'][(x + y) % 3];
                    contour(c, '#0a1517', '#1c4a48', x, y + 12, 18, 28);
                    c.globalAlpha = 0.55;
                    bloc(c, teinte, x + 2, y + 24, 14, 14);
                    c.globalAlpha = 1;
                    bloc(c, '#0a1517', x + 5, y + 6, 8, 7);
                }
            }
        },
    },
    accordillo: {
        sol: '#c97a3d',
        bord: '#ffd08a',
        dessiner(c) {
            bandes(c, ['#3a2a6b', '#8a3f7a', '#dc6a5c', '#f79a5a', '#ffc97a']);
            disque(c, '#fff0b8', 206, 268, 36);
            for (const [x, l, h, couleur] of [
                [-20, 110, 150, '#a8492f'],
                [190, 130, 118, '#a8492f'],
                [70, 90, 74, '#7d3226'],
            ]) {
                polygone(c, couleur, [
                    [x, SOL_Y],
                    [x + 14, SOL_Y - h],
                    [x + l - 14, SOL_Y - h],
                    [x + l, SOL_Y],
                ]);
                bloc(c, '#c96a42', x + 14, SOL_Y - h, l - 28, 5);
            }
        },
    },
    xylofaon: {
        sol: '#2c5a36',
        bord: '#8fdc6a',
        dessiner(c) {
            bandes(c, ['#8fd3c8', '#a8dfb8', '#c4e8a4', '#9ccf86', '#6fae6c']);
            disque(c, '#fff6cf', 216, 92, 26);
            relief(c, '#5b9a63', 330, 16, 40, 1);
            const des = semer(17);
            for (const [couleur, tronc, base] of [
                ['#3f7d50', '#5a4632', 26],
                ['#2c5f3e', '#46341f', 0],
            ]) {
                for (let x = -14 + base; x < L; x += 62) {
                    const y = 270 + des(-20, 34) + (base ? 0 : 40);
                    bloc(c, tronc, x + 20, y, 9, SOL_Y - y);
                    for (const [dx, dy, r] of [
                        [10, 0, 20],
                        [38, 2, 19],
                        [24, -20, 23],
                    ])
                        disque(c, couleur, x + dx, y + dy, r);
                }
            }
            for (let x = 6; x < L; x += 26)
                disque(c, ['#ff8fa3', '#ffd45a', '#ffffff'][(x / 2) % 3], x, SOL_Y - 4, 2);
        },
    },
    cornemouette: {
        sol: '#3f7a45',
        bord: '#8bc96a',
        dessiner(c) {
            bandes(c, ['#6d8fb0', '#87a8c2', '#a6c2d1', '#c6d8dc', '#dfe6e0']);
            for (const [x, y, r] of [
                [40, 90, 18],
                [62, 84, 22],
                [88, 92, 16],
                [206, 150, 16],
                [226, 144, 20],
                [248, 152, 14],
            ])
                disque(c, '#f2f6f6', x, y, r);
            bloc(c, '#3f6f8c', 0, 356, L, SOL_Y - 356);
            for (let y = 366; y < SOL_Y; y += 14)
                for (let x = (y * 3) % 30; x < L; x += 44) bloc(c, '#7fa8bd', x, y, 16, 2);
            polygone(c, '#4a5b62', [
                [-10, SOL_Y],
                [-10, 300],
                [34, 292],
                [58, 340],
                [74, SOL_Y],
            ]);
            polygone(c, '#5fa354', [
                [-10, 300],
                [34, 290],
                [44, 306],
                [-10, 312],
            ]);
            bloc(c, '#f4f0ea', 12, 214, 16, 80);
            for (const y of [230, 258]) bloc(c, '#c4283f', 12, y, 16, 12);
            bloc(c, '#ffe08a', 13, 202, 14, 12);
            bloc(c, '#2b3338', 10, 196, 20, 6);
        },
    },
    contrebasset: {
        sol: '#5a2f1c',
        bord: '#e0b04a',
        dessiner(c) {
            bandes(c, ['#2a0d1c', '#3d1226', '#541a31', '#6d243b', '#7f2e42']);
            for (let i = 0; i < 3; i++) {
                const y = 96 + i * 92;
                for (const x of [-6, 208]) {
                    contour(c, '#5c3a10', '#b98a35', x, y + 38, 86, 14);
                    for (let q = 0; q < 3; q++) {
                        bloc(c, '#1c0812', x + 7 + q * 27, y, 20, 38);
                        disque(c, '#3d1226', x + 17 + q * 27, y + 26, 6);
                        bloc(c, '#ffe59a', x + 15 + q * 27, y + 43, 4, 4);
                    }
                }
            }
            for (let i = 0; i < 9; i++)
                disque(
                    c,
                    i % 2 ? '#ffe59a' : '#fff6da',
                    100 + i * 11,
                    52 + Math.round(9 * Math.sin((i / 8) * Math.PI)),
                    4
                );
            bloc(c, '#b98a35', 143, 0, 3, 50);
            c.globalAlpha = 0.13;
            polygone(c, '#fff0b8', [
                [110, 60],
                [178, 60],
                [240, SOL_Y],
                [48, SOL_Y],
            ]);
            c.globalAlpha = 1;
        },
    },
    metrognome: {
        sol: '#3a2618',
        bord: '#d9a441',
        dessiner(c) {
            bandes(c, ['#1a1430', '#251b40', '#33254e', '#443059', '#573d60']);
            disque(c, '#14102a', 144, 170, 98);
            disque(c, '#f3e2b0', 144, 170, 90);
            disque(c, '#fff6d8', 144, 170, 80);
            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI) / 6;
                disque(
                    c,
                    '#3a2618',
                    Math.round(144 + 70 * Math.cos(angle)),
                    Math.round(170 + 70 * Math.sin(angle)),
                    i % 3 ? 3 : 6
                );
            }
            polygone(c, '#3a2618', [
                [140, 172],
                [148, 172],
                [146, 112],
                [142, 112],
            ]);
            polygone(c, '#3a2618', [
                [142, 166],
                [142, 174],
                [190, 200],
                [193, 196],
            ]);
            disque(c, '#c4283f', 144, 170, 6);
            for (const [x, y, r] of [
                [36, 392, 34],
                [250, 410, 44],
                [108, 430, 22],
            ]) {
                disque(c, '#241a3a', x, y, r);
                for (let a = 0; a < 10; a++) {
                    const angle = (a * Math.PI) / 5;
                    disque(
                        c,
                        '#241a3a',
                        Math.round(x + r * Math.cos(angle)),
                        Math.round(y + r * Math.sin(angle)),
                        6
                    );
                }
                disque(c, '#443059', x, y, Math.round(r * 0.4));
            }
        },
    },
    silence: {
        sol: '#08070d',
        bord: '#6b5cff',
        dessiner(c) {
            bandes(c, ['#07060c', '#0d0a18', '#151027', '#1e1738', '#2a2050']);
            const des = semer(33);
            for (let i = 0; i < 70; i++)
                bloc(c, i % 5 ? '#4a3f80' : '#efeaff', des(0, L), des(0, 400), 2, 2);
            for (let i = 0; i < 9; i++) {
                const h = des(40, 190);
                bloc(c, '#0b0912', i * 34 - 4, SOL_Y - h, 24, h);
                bloc(c, '#1c1633', i * 34 - 4, SOL_Y - h, 24, 2);
            }
        },
    },
    couchant: {
        sol: '#1a1230',
        bord: '#3a2c5c',
        dessiner(c) {
            bandes(c, ['#2f2a5e', '#5a3f7d', '#a35a86', '#e58a74', '#ffc27a']);
            disque(c, '#fff0b8', 206, 300, 38);
            relief(c, '#4a356b', 400, 13, 34);
            relief(c, '#2a2147', 432, 7, 22, 2);
        },
    },
    aube: {
        sol: '#1c1236',
        bord: '#3a2060',
        dessiner(c) {
            bandes(c, ['#1c1440', '#3a2465', '#8a3a78', '#e8605c', '#ffb347']);
            c.globalAlpha = 0.14;
            for (let a = 0; a < 12; a++) {
                const pointe = (angle) => [
                    144 + 600 * Math.cos(angle),
                    400 - 600 * Math.sin(angle),
                ];
                polygone(c, '#fff0b8', [
                    [144, 400],
                    pointe((a * Math.PI) / 12),
                    pointe(((a + 0.5) * Math.PI) / 12),
                ]);
            }
            c.globalAlpha = 1;
            disque(c, '#fff0b8', 144, 400, 62);
            relief(c, '#3a2060', 412, 11, 30);
            relief(c, '#1c1236', 440, 6, 20, 1);
        },
    },
};

/** Même image, sans couleur et plus sombre : le monde quand le Silence est passé. */
function griser(c) {
    const image = c.getImageData(0, 0, L, H);
    const { data } = image;
    for (let i = 0; i < data.length; i += 4) {
        const gris = (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) * 0.62 + 10;
        data[i] = gris;
        data[i + 1] = gris;
        data[i + 2] = gris + 5;
    }
    c.putImageData(image, 0, 0);
}

/** Prépare le décor d'un monde, en couleur et éteint. @param {any} scene @param {string} nom */
export function creerDecor(scene, nom) {
    const { sol, bord, dessiner } = DECORS[nom];
    const peindre = (c) => {
        dessiner(c);
        bloc(c, sol, 0, SOL_Y, L, H - SOL_Y);
        bloc(c, bord, 0, SOL_Y, L, 2);
    };
    creer(scene, `lg-decor-${nom}`, L, H, peindre);
    creer(scene, `lg-decor-${nom}-gris`, L, H, (c) => {
        peindre(c);
        griser(c);
    });
}
