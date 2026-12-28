/** Les murs que lancent les boss : dessinés à chaque image, car leur taille change en route. */
import { SOL_Y } from './vols.js';

const NOIR = 0x14091f;

/** Une colonne qui vient du plafond, une autre qui vient du sol. */
const deuxCotes = (tir, dessiner) => {
    if (tir.haut > 0) dessiner(0, tir.haut, -1);
    if (tir.bas < SOL_Y) dessiner(tir.bas, SOL_Y - tir.bas, 1);
};

/** @type {Record<string, (g: any, tir: any, temps: number) => void>} */
export const MURS = {
    vibre(g, tir, temps) {
        deuxCotes(tir, (y0, h) => {
            for (let y = y0; y < y0 + h; y += 6) {
                const x = tir.x + 6 * Math.sin(y * 0.16 + temps * 0.5);
                const part = Math.min(6, y0 + h - y);
                g.fillStyle(0xff2e4d, 1).fillRect(x - 2, y, 18, part);
                g.fillStyle(0xffe0e6, 1).fillRect(x + 4, y, 6, part);
            }
        });
    },
    machoire(g, tir) {
        const cx = tir.x + tir.larg / 2;
        deuxCotes(tir, (y, h, sens) => {
            // Deux coques rondes au bout d'un cordon ; le bois est clair du côté qui claque.
            const bord = sens < 0 ? y + h : y;
            const centre = bord + sens * 20;
            g.fillStyle(0xffd45a, 1).fillRect(cx - 2, y, 4, h);
            g.fillStyle(NOIR, 1).fillCircle(cx, centre, 22);
            g.fillStyle(0xb03a2e, 1).fillCircle(cx, centre, 19);
            g.fillStyle(0xd96a4a, 1).fillCircle(cx - 5, centre - 5, 8);
            g.fillStyle(0xffe0b0, 1).fillRect(cx - 15, bord + (sens < 0 ? -5 : 1), 30, 4);
            g.fillStyle(NOIR, 1).fillRect(cx - 9, centre + sens * 13, 18, 4);
        });
    },
    geyser(g, tir, temps) {
        // La bouche rougeoie avant même l'éruption : on sait d'où ça va partir.
        g.fillStyle(0x2a1218, 1).fillRect(tir.x - 8, SOL_Y - 7, tir.larg + 16, 7);
        g.fillStyle(0xff8a3d, 1).fillRect(tir.x - 2, SOL_Y - 7, tir.larg + 4, 3);
        const h = SOL_Y - tir.bas;
        if (h < 8) return;
        const [x, l] = [tir.x, tir.larg];
        g.fillStyle(0xd13b12, 1).fillRect(x, tir.bas, l, h);
        g.fillStyle(0xff8a3d, 1).fillRect(x + 5, tir.bas + 4, l - 10, h - 4);
        g.fillStyle(0xffd45a, 1).fillRect(x + 12, tir.bas + 10, l - 24, h - 10);
        for (let i = 0; i < 6; i++) {
            const y = SOL_Y - ((temps * 7 + i * 47) % h);
            g.fillStyle(0xfff6cf, 1).fillRect(x + 4 + ((i * 11) % (l - 10)), y, 4, 7);
        }
        for (let i = 0; i < 5; i++)
            g.fillStyle(i % 2 ? 0xffd45a : 0xff8a3d, 1).fillRect(
                x - 6 + i * 10,
                tir.bas - 3 - 5 * Math.abs(Math.sin(temps * 0.3 + i * 1.7)),
                8,
                9
            );
    },
    glace(g, tir) {
        for (let y = 0; y < tir.haut; y += 5) {
            const l = Math.max(4, tir.larg * (1 - 0.72 * (y / tir.haut)));
            const x = tir.x + (tir.larg - l) / 2;
            g.fillStyle(0x3c78a8, 1).fillRect(x - 2, y, l + 4, 5);
            g.fillStyle(0xbfe3fa, 1).fillRect(x, y, l, 5);
            g.fillStyle(0xffffff, 1).fillRect(x + 1, y, Math.max(2, l * 0.28), 5);
        }
        g.fillStyle(0xf2f9ff, 1).fillRect(tir.x - 10, 0, tir.larg + 20, 7);
    },
    tentacule(g, tir, temps) {
        deuxCotes(tir, (y0, h, sens) => {
            for (let k = 0; k < h; k += 6) {
                const part = k / h;
                const l = tir.larg * (0.5 + 0.6 * part);
                const x = tir.x + tir.larg / 2 + 7 * (1 - part) * Math.sin(k * 0.05 + temps * 0.1);
                const y = sens < 0 ? y0 + h - k - 6 : y0 + k;
                g.fillStyle(0x2a0b20, 1).fillRect(x - l / 2 - 2, y, l + 4, 6);
                g.fillStyle(0x8a2f63, 1).fillRect(x - l / 2, y, l, 6);
                g.fillStyle(0xb04a80, 1).fillRect(x - l / 2, y, l * 0.4, 6);
                if (k % 24 === 12) g.fillStyle(0xffd0e0, 1).fillRect(x + l * 0.08, y, 5, 5);
            }
        });
    },
    secousse(g, tir) {
        const h = SOL_Y - tir.bas;
        for (const [couleur, marge] of [
            [NOIR, 0],
            [0x8a7a68, 3],
        ])
            for (let i = 0; i < 3; i++) {
                const haut = h * [0.72, 1, 0.6][i];
                const x = tir.x + i * 13;
                g.fillStyle(couleur, 1).fillTriangle(
                    x - 4 + marge,
                    SOL_Y,
                    x + 7,
                    SOL_Y - haut + marge * 2,
                    x + 20 - marge,
                    SOL_Y
                );
            }
        g.fillStyle(0xffd45a, 1).fillRect(tir.x - 12, SOL_Y - 4, tir.larg + 24, 4);
    },
    sable(g, tir, temps) {
        deuxCotes(tir, (y0, h) => {
            g.fillStyle(0xc98b4b, 0.96).fillRect(tir.x, y0, tir.larg, h);
            for (let i = 0; i < 26; i++) {
                const y = y0 + ((i * 53) % Math.max(1, h));
                const x = tir.x - 10 + ((i * 31 + temps * 5) % (tir.larg + 20));
                g.fillStyle(i % 2 ? 0xffe3b0 : 0x8f5a2a, 1).fillRect(x, y, 12, 3);
            }
        });
    },
};
