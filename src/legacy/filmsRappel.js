/** Le bonus d'après la fin : le public en redemande, et c'est au tour de Maestro. */
import { playMusic } from '../audio.js';
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { creerFloppy } from './filmFin.js';
import { fontaine } from './filmActeurs.js';
import { borner, entre, L, melange } from './filmOutils.js';
import { MONDES } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const NOMS = Object.keys(MONDES);

/** Les douze, en gradins, qui sautent sur place. */
function creerPublic(o, hauts) {
    const troupe = NOMS.map((nom, i) => ({
        objet: o.image(nom, 0, 0, 1.35),
        x: 28 + (i % 6) * 46,
        y: hauts[Math.floor(i / 6)],
        i,
    }));
    return (ms, joie = 1) => {
        for (const { objet, x, y, i } of troupe)
            objet.setPosition(x, y - Math.abs(Math.sin(ms / 170 + i * 0.9)) * 10 * joie);
    };
}

/** Il se cache derrière sa baguette, puis s'élance. @type {Plan} */
const ENCORE = {
    duree: 8600,
    legende: t('« Un rappel ! » Le public veut voir Maestro voler. Entre les tuyaux, bien sûr.'),
    sons: [
        [0.06, SOUND.LAUGH],
        [0.6, SOUND.JUMP],
        [0.72, SOUND.RIFF],
    ],
    creer(o, scene) {
        playMusic('jeu', { restart: true });
        o.decor('couchant');
        const sauter = creerPublic(o, [150, 204]);
        const maestro = o.image('maestro', L / 2, SOL_Y, 2.8).setOrigin(0.5, 1);
        const vol = o.image('maestro-vol', 0, 0, 1.7);
        const floppy = creerFloppy(o, scene);
        const appels = [0, 1, 2].map((i) =>
            o.texte(52 + i * 92, 96, t('ENCORE !'), 8, i === 1 ? '#ffd45a' : '#ffffff')
        );
        return (p, ms) => {
            sauter(ms);
            appels.forEach((appel, i) => {
                const crie = Math.sin(ms / 260 + i * 2);
                appel.setAlpha(crie > 0 ? 1 - entre(p, 0.5, 0.6) : 0).setY(96 - crie * 8);
            });
            // Tout rouge, il se tasse. Floppy vient le pousser.
            const gene = entre(p, 0.12, 0.3) * (1 - entre(p, 0.5, 0.58));
            const vert = Math.round(melange(255, 130, gene));
            const part = entre(p, 0.58, 0.62);
            maestro.setTint((255 << 16) | (vert << 8) | vert).setAlpha(1 - part);
            maestro.setScale(2.8 * (ms % 1800 > 900 ? 1 : -1), 2.8 * (1 - gene * 0.18));
            const pousse = entre(p, 0.36, 0.52);
            floppy(melange(-40, L / 2 - 52, pousse), SOL_Y - 60, 1.4, ms);
            const envol = borner((p - 0.6) / 0.34);
            vol.setAlpha(part)
                .setPosition(melange(L / 2, L + 70, envol * envol), melange(SOL_Y - 60, 250, envol))
                .setRotation(-0.35 * (1 - envol));
        };
    },
};

/** Il salue, fier comme un débutant. @type {Plan} */
const SALUT = {
    duree: 9400,
    legende: t('Maestro n’a presque rien touché. Floppy est très fier de son élève.'),
    sons: [
        [0.1, SOUND.RIFF],
        [0.5, SOUND.RIFF],
        [0.78, SOUND.LAUGH],
    ],
    creer(o, scene) {
        playMusic('menu', { restart: true });
        o.decor('aube');
        const sauter = creerPublic(o, [SOL_Y - 52, SOL_Y - 12]);
        const jouer = fontaine(o, 9);
        const maestro = o.image('maestro', L / 2, 330, 3).setOrigin(0.5, 1);
        const baguette = o.image('baguette', 0, 0, 2).setOrigin(0.1, 0.5);
        const floppy = creerFloppy(o, scene);
        const coeur = o.image('coeur', 0, 0, 2.2);
        const eclats = [0xff4d6d, 0xffd45a, 0x5ff2ff, 0xc9f26b].map((couleur, i) =>
            o.eclat(46 + i * 65, 120 + (i % 2) * 44, couleur)
        );
        return (p, ms) => {
            sauter(ms);
            jouer(L / 2, 230, ms, 0.9, 1.3);
            // Trois saluts, de plus en plus bas ; au dernier, il manque de tomber.
            const plonge = Math.max(0, Math.sin(p * Math.PI * 6)) * (0.4 + p * 0.6);
            const salut = p < 0.84 ? plonge : 0;
            maestro.setRotation(salut * 0.7).setPosition(L / 2 - salut * 6, 330);
            const main = entre(p, 0.2, 0.3);
            // La baguette va à Floppy, pour un instant.
            baguette
                .setPosition(melange(L / 2 + 26, 214, main), melange(276, 168, main))
                .setRotation(-0.8 + 0.4 * Math.sin(ms / 180));
            floppy(
                melange(L + 40, 196, entre(p, 0.04, 0.18)),
                172 + 6 * Math.sin(ms / 240),
                1.8,
                ms
            );
            eclats.forEach((eclat, i) => eclat(((ms / 1400 + i * 0.25) % 1) * 1.2));
            const vie = borner((p - 0.82) / 0.16);
            coeur.setPosition(180, 140 - vie * 50).setAlpha(vie > 0 ? 1 - vie : 0);
        };
    },
};

export const RAPPELS = { 'arrivee-maestro': [ENCORE], 'maestro-1': [SALUT] };
