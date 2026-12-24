/** Un obstacle par monde. */
import { bloc, contour, creer, disque, polygone, semer } from './pinceaux.js';

export const HAUT_OBSTACLE = 440;
const LARGE_OBSTACLE = 44;

/**
 * Motif d'un obstacle, dessiné depuis son ouverture (y = 0) vers l'extérieur.
 * @type {Record<string, (c: CanvasRenderingContext2D) => void>}
 */
const OBSTACLES = {
    riffbec(c) {
        for (let y = 0; y < HAUT_OBSTACLE; y += 42) {
            contour(c, '#5d4f6b', '#211b29', 0, y, 44, 42);
            bloc(c, '#c9a227', 3, y + 4, 38, 5);
            for (let i = 0; i < 5; i++) bloc(c, '#17131c', 9 + i * 6, y + 6, 1, 1);
            for (const x of [12, 31]) {
                disque(c, '#6b5d78', x, y + 25, 9);
                disque(c, '#0c0a10', x, y + 25, 8);
                disque(c, '#6b5d78', x, y + 25, 2);
            }
        }
        bloc(c, '#ff8a3d', 0, 0, 44, 2);
    },
    boulonbat(c) {
        bloc(c, '#9fb4b8', 9, 0, 26, HAUT_OBSTACLE);
        bloc(c, '#dcebed', 13, 0, 4, HAUT_OBSTACLE);
        bloc(c, '#5f7479', 31, 0, 4, HAUT_OBSTACLE);
        for (let y = 38; y < HAUT_OBSTACLE; y += 20) contour(c, '#26343a', '#4b5f64', 5, y, 34, 7);
        contour(c, '#5a2413', '#c4542d', 0, 0, 44, 26);
        bloc(c, '#e98452', 3, 3, 38, 4);
        for (const x of [6, 34]) bloc(c, '#5a2413', x, 14, 4, 4);
    },
    escarbille(c) {
        const des = semer(3);
        polygone(c, '#6d5a94', [
            [0, 14],
            [9, 1],
            [19, 8],
            [29, 0],
            [44, 12],
            [44, 440],
            [0, 440],
        ]);
        polygone(c, '#2a2138', [
            [1, 15],
            [9, 3],
            [19, 10],
            [29, 2],
            [43, 13],
            [43, 440],
            [1, 440],
        ]);
        polygone(c, '#43355c', [
            [8, 12],
            [16, 12],
            [14, 440],
            [8, 440],
        ]);
        let x = 27;
        for (let y = 14; y < HAUT_OBSTACLE; y += 5) {
            x = Math.min(38, Math.max(20, x + des(-3, 3)));
            bloc(c, y % 3 ? '#ff7a29' : '#ffc93d', x, y, 2, 6);
        }
    },
    hurlotte(c) {
        contour(c, '#0b1424', '#24334d', 5, 0, 34, HAUT_OBSTACLE);
        for (let y = 30; y < HAUT_OBSTACLE; y += 17) {
            bloc(c, '#4b6388', 11, y, 14, 1);
            bloc(c, '#4b6388', 9, y + 1, 2, 2);
            bloc(c, '#4b6388', 25, y + 1, 2, 3);
            bloc(c, '#17233a', 30, y + 8, 5, 1);
        }
        contour(c, '#7fb2d6', '#dcf1ff', 0, 0, 44, 13);
        [9, 5, 12, 7, 10, 4].forEach((h, i) =>
            polygone(c, '#bfe3fa', [
                [1 + i * 7, 13],
                [8 + i * 7, 13],
                [4.5 + i * 7, 13 + h],
            ])
        );
    },
    grondin(c) {
        for (let y = 26; y < HAUT_OBSTACLE; y += 20) {
            for (const [couleur, r] of [
                ['#4a2c1a', 12],
                ['#8a5a3a', 11],
                ['#4a2c1a', 7],
            ])
                disque(c, couleur, 22, y + 10, r);
            disque(c, '#0f3447', 22, y + 10, 6);
            bloc(c, '#c0824f', 20, y + 16, 4, 10);
        }
        contour(c, '#1a262c', '#5b6b73', 0, 0, 44, 30);
        bloc(c, '#93a7b0', 4, 4, 36, 4);
        for (const x of [6, 34]) bloc(c, '#1a262c', x, 17, 5, 5);
    },
    orguepe(c) {
        [7, 0, 3, 10].forEach((haut, i) => {
            contour(c, '#5c3a10', '#d9a441', i * 11, haut, 11, HAUT_OBSTACLE);
            bloc(c, '#ffe59a', i * 11 + 2, haut + 1, 2, HAUT_OBSTACLE);
            bloc(c, '#3a2208', i * 11 + 3, haut + 12, 5, 5);
        });
    },
    theremite(c) {
        contour(c, '#0b1f1a', '#2c5a4c', 12, 20, 20, HAUT_OBSTACLE);
        for (let y = 26; y < HAUT_OBSTACLE; y += 7) {
            bloc(c, '#d9823b', 8, y, 28, 4);
            bloc(c, '#ffc58a', 8, y, 28, 1);
        }
        disque(c, '#0b1f1a', 22, 13, 13);
        disque(c, '#c9f26b', 22, 13, 12);
        disque(c, '#f4ffd0', 18, 9, 4);
    },
    accordillo(c) {
        contour(c, '#143820', '#3f8f4f', 8, 0, 28, HAUT_OBSTACLE);
        for (const x of [14, 21, 28]) bloc(c, '#2b6a3a', x, 6, 2, HAUT_OBSTACLE);
        for (let y = 14; y < HAUT_OBSTACLE; y += 15) {
            bloc(c, '#fff3dc', 4, y, 5, 1);
            bloc(c, '#fff3dc', 35, y + 6, 5, 1);
            bloc(c, '#fff3dc', 17, y + 4, 1, 3);
            bloc(c, '#fff3dc', 25, y + 9, 1, 3);
        }
        disque(c, '#a11d55', 22, 5, 6);
        disque(c, '#ff5c93', 22, 4, 4);
        disque(c, '#ffd45a', 22, 4, 1);
    },
    xylofaon(c) {
        contour(c, '#2a140c', '#7a4a2a', 9, 0, 26, HAUT_OBSTACLE);
        for (let y = 24; y < HAUT_OBSTACLE; y += 26) bloc(c, '#5a3218', 13 + (y % 3) * 4, y, 8, 2);
        const couleurs = ['#ff4d6d', '#ffab2e', '#ffd45a', '#5fd38a', '#4db8ff', '#8f7bff'];
        for (let i = 0; i * 13 < HAUT_OBSTACLE; i++) {
            contour(c, '#2a140c', couleurs[i % 6], 2, i * 13, 40, 9);
            bloc(c, '#ffffff', 5, i * 13 + 2, 10, 2);
        }
    },
    cornemouette(c) {
        const des = semer(21);
        for (let y = 0; y < HAUT_OBSTACLE; y += 12) {
            const retrait = y ? des(0, 4) : 0;
            contour(c, '#1f2c33', '#5d7078', retrait, y, 44 - retrait - (y ? des(0, 4) : 0), 13);
            bloc(c, '#83969c', retrait + 4, y + 3, des(8, 20), 2);
            bloc(c, '#44565d', des(14, 28), y + 8, des(5, 12), 2);
        }
        bloc(c, '#4f9a4a', 0, 0, 44, 6);
        for (let x = 1; x < 44; x += 6) bloc(c, '#79c25c', x, 0, 3, 9);
    },
    contrebasset(c) {
        contour(c, '#3b0a14', '#8e1f33', 4, 0, 36, HAUT_OBSTACLE);
        for (const x of [9, 17, 25, 33]) {
            bloc(c, '#b8354a', x, 0, 3, HAUT_OBSTACLE);
            bloc(c, '#5f1222', x + 4, 0, 2, HAUT_OBSTACLE);
        }
        contour(c, '#5c3a10', '#e0b04a', 0, 0, 44, 11);
        bloc(c, '#fff0b8', 3, 3, 38, 2);
        for (let x = 2; x < 44; x += 6) bloc(c, '#e0b04a', x, 11, 3, 6);
    },
    metrognome(c) {
        contour(c, '#1a1020', '#6a4a2c', 14, 0, 16, HAUT_OBSTACLE);
        bloc(c, '#8f6a42', 17, 0, 3, HAUT_OBSTACLE);
        for (let y = 48; y < HAUT_OBSTACLE; y += 46) {
            for (let a = 0; a < 8; a++) {
                const angle = (a * Math.PI) / 4;
                const [x, z] = [22 + 17 * Math.cos(angle), y + 17 * Math.sin(angle)];
                disque(c, '#b9822e', Math.round(x), Math.round(z), 4);
            }
            disque(c, '#b9822e', 22, y, 16);
            disque(c, '#f0c052', 22, y, 13);
            disque(c, '#6a4a2c', 22, y, 5);
        }
        contour(c, '#1a1020', '#d9a441', 0, 0, 44, 20);
        bloc(c, '#ffe59a', 4, 4, 36, 3);
    },
    /** Ceux où Maestro a appris à voler. */
    tuyau(c) {
        contour(c, '#3a2a22', '#b8794a', 4, 0, 36, HAUT_OBSTACLE);
        bloc(c, '#e0ab78', 9, 0, 6, HAUT_OBSTACLE);
        bloc(c, '#8f5a34', 33, 0, 4, HAUT_OBSTACLE);
        contour(c, '#3a2a22', '#c98a58', 0, 0, 44, 20);
        bloc(c, '#e8bb8c', 4, 4, 36, 3);
    },
    pilier(c) {
        contour(c, '#362a57', '#5b4a86', 5, 0, 34, HAUT_OBSTACLE);
        bloc(c, '#8a75bd', 10, 0, 4, HAUT_OBSTACLE);
        for (let y = 22; y < HAUT_OBSTACLE; y += 18) bloc(c, '#362a57', 5, y, 34, 1);
        contour(c, '#362a57', '#8a75bd', 0, 0, 44, 10);
    },
};

export function creerObstacles(scene) {
    for (const [monde, dessiner] of Object.entries(OBSTACLES))
        creer(scene, `lg-obstacle-${monde}`, LARGE_OBSTACLE, HAUT_OBSTACLE, dessiner);
}
