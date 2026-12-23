/** Dessine une fois pour toutes les personnages et les objets du mode aventure. */
import { AILES, DESSINS, PALETTE_AILES } from './dessins.js';
import { creerObstacles } from './obstacles.js';
import { bloc, creer, disque, lettres, polygone, semer } from './pinceaux.js';

function creerPersonnages(scene) {
    for (const [nom, { lignes, palette }] of Object.entries(DESSINS)) {
        const largeur = Math.max(...lignes.map((ligne) => ligne.length));
        creer(scene, `lg-${nom}`, largeur, lignes.length, (c) => lettres(c, lignes, palette));
    }
    const { lignes, palette } = DESSINS.riffbec;
    for (const [nom, aile] of Object.entries(AILES)) {
        creer(scene, `lg-riffbec-${nom}`, 28, lignes.length, (c) => {
            lettres(c, lignes, palette);
            lettres(c, aile.lignes, PALETTE_AILES, aile.x, aile.y);
        });
    }
}

/** Le Silence : une masse noire, avec un symbole « pause » en guise de regard. */
function creerSilence(scene) {
    creer(scene, 'lg-silence', 220, 180, (c) => {
        const des = semer(11);
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const loin = des(56, 78);
            const [x, y] = [110 + loin * Math.cos(angle), 90 + loin * 0.8 * Math.sin(angle)];
            disque(c, '#050508', Math.round(x), Math.round(y), des(16, 28));
        }
        disque(c, '#050508', 110, 90, 66);
    });
    creer(scene, 'lg-regard', 44, 50, (c) => {
        for (const x of [0, 28]) {
            bloc(c, '#6b5cff', x, 0, 16, 50);
            bloc(c, '#efeaff', x + 2, 2, 12, 46);
        }
    });
}

function creerObjets(scene) {
    creer(scene, 'lg-note', 16, 18, (c) => {
        const trace = (couleur, d) => {
            bloc(c, couleur, 6 + d, d, 2, 13);
            bloc(c, couleur, 6 + d, d, 8, 4);
            bloc(c, couleur, 1 + d, 10 + d, 7, 5);
        };
        for (const [x, y] of [
            [0, 0],
            [2, 0],
            [0, 2],
            [2, 2],
        ]) {
            c.save();
            c.translate(x, y);
            trace('#4a2a08', 0);
            c.restore();
        }
        trace('#ffd45a', 1);
        bloc(c, '#fff6cf', 3, 12, 2, 1);
    });
    creer(scene, 'lg-vinyle', 26, 26, (c) => {
        disque(c, '#efeaff', 13, 13, 12);
        disque(c, '#15101f', 13, 13, 11);
        disque(c, '#3a2f55', 13, 13, 8);
        disque(c, '#15101f', 13, 13, 7);
        disque(c, '#ff2e4d', 13, 13, 4);
        bloc(c, '#efeaff', 12, 12, 2, 2);
    });
    creer(scene, 'lg-coeur', 13, 11, (c) => {
        const forme = [
            '.kkk...kkk.',
            'krrrk.krrrk',
            'krwrrkrrrrk',
            'krrrrrrrrrk',
            '.krrrrrrrk.',
            '..krrrrrk..',
            '...krrrk...',
            '....krk....',
            '.....k.....',
        ];
        lettres(c, forme, { k: '#1c0712', r: '#ff3d5e', w: '#ffc2cc' }, 1, 1);
    });
    creer(scene, 'lg-baguette', 30, 6, (c) => {
        bloc(c, '#ffe08a', 5, 2, 25, 2);
        disque(c, '#e58a3c', 3, 3, 2);
    });
    creer(scene, 'lg-pixel', 3, 3, (c) => bloc(c, '#ffffff', 0, 0, 3, 3));
    creer(scene, 'lg-cage', 84, 100, (c) => {
        polygone(c, '#8c8c9c', [
            [30, 0],
            [54, 0],
            [84, 92],
            [0, 92],
        ]);
        polygone(c, '#15151b', [
            [31, 2],
            [53, 2],
            [81, 91],
            [3, 91],
        ]);
        bloc(c, '#8c8c9c', 0, 91, 84, 7);
    });
    creer(scene, 'lg-barreaux', 84, 92, (c) => {
        for (let i = 1; i < 6; i++) {
            for (let y = 0; y < 92; y++)
                bloc(c, '#8c8c9c', Math.round(30 + 4 * i + (y / 92) * (10 * i - 30)), y, 1, 1);
        }
    });
}

/** Larsen : un ampli géant que le Silence a avalé. */
function creerLarsen(scene) {
    creer(scene, 'lg-larsen', 104, 128, (c) => {
        const des = semer(5);
        for (let i = 0; i < 16; i++) disque(c, '#050508', des(10, 94), des(8, 26), des(6, 12));
        bloc(c, '#050508', 4, 18, 96, 108);
        bloc(c, '#2a2134', 8, 22, 88, 100);
        bloc(c, '#c9a227', 12, 26, 80, 10);
        for (let i = 0; i < 6; i++) bloc(c, '#17131c', 18 + i * 13, 29, 4, 4);
        for (const x of [30, 74]) {
            disque(c, '#6b5d78', x, 62, 19);
            disque(c, '#0c0a10', x, 62, 17);
            bloc(c, '#6b5cff', x - 5, 50, 10, 24);
            bloc(c, '#efeaff', x - 3, 52, 6, 20);
        }
        bloc(c, '#0c0a10', 20, 90, 64, 24);
        for (let i = 0; i < 8; i++) {
            polygone(c, '#efeaff', [
                [20 + i * 8, 90],
                [28 + i * 8, 90],
                [24 + i * 8, 99],
            ]);
            polygone(c, '#efeaff', [
                [20 + i * 8, 114],
                [28 + i * 8, 114],
                [24 + i * 8, 105],
            ]);
        }
        for (const x of [14, 58, 82]) bloc(c, '#050508', x, 118, 6, 10);
    });
}

/** @param {any} scene */
export function creerTexturesLegacy(scene) {
    creerPersonnages(scene);
    creerSilence(scene);
    creerObjets(scene);
    creerLarsen(scene);
    creerObstacles(scene);
}
