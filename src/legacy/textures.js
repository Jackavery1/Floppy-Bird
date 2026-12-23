/** Dessine une fois pour toutes les personnages et les objets du mode aventure. */
import { AILES, PALETTE_AILES } from './dessinRiffbec.js';
import { DESSINS } from './dessins.js';
import { creerBoss } from './dessinsBoss.js';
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
    creer(scene, 'lg-doigt', 14, 18, (c) => {
        const forme = [
            '....kk........',
            '...kwwk.......',
            '...kwwk.......',
            '...kwwk.......',
            '...kwwkkk.....',
            '...kwwkwwkkk..',
            '...kwwkwwkwwk.',
            '.kkkwwwwwwwwk.',
            'kwwkwwwwwwwwwk',
            'kwwwwwwwwwwwwk',
            '.kwwwwwwwwwwwk',
            '..kwwwwwwwwwwk',
            '..kwwwwwwwwwk.',
            '...kwwwwwwwwk.',
            '....kwwwwwwk..',
            '....kddddddk..',
            '....kddddddk..',
            '....kkkkkkkk..',
        ];
        lettres(c, forme, { k: '#14091f', w: '#ffffff', d: '#ffd45a' });
    });
    creer(scene, 'lg-piece', 11, 11, (c) => {
        disque(c, '#6b4308', 5, 5, 5);
        disque(c, '#ffd45a', 5, 5, 4);
        bloc(c, '#b87a14', 4, 2, 2, 7);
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

/** @param {any} scene */
export function creerTexturesLegacy(scene) {
    creerPersonnages(scene);
    creerSilence(scene);
    creerObjets(scene);
    creerBoss(scene);
    creerObstacles(scene);
}
