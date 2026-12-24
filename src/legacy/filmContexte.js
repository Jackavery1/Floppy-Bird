/* eslint max-lines: off -- des plans, pas de la logique */
/** Le pays, la place du Silence, et pourquoi il se fâche. Quatre plans du film d'ouverture. */
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { creerPartition, creerSilence, fontaine } from './filmActeurs.js';
import { borner, entre, H, L, melange } from './filmOutils.js';
import { MONDES, NIVEAUX } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const BANDES = ['escarbille', 'boulonbat', 'metrognome'];

/** Trois lieux gris s'allument quand leur musicien joue. @type {Plan} */
export const FONCTIONS = {
    duree: 7600,
    legende: t(
        'Une note, et le volcan chauffe, l’usine tourne, l’horloge avance. Sans musique, tout s’arrête.'
    ),
    sons: BANDES.flatMap((nom, i) =>
        [0, 1, 2, 3].map((n) => [0.1 + i * 0.2 + n * 0.03, [nom, n * 2]])
    ),
    creer(o) {
        const hauteur = 152;
        const lieux = BANDES.map((nom, i) => {
            const y = i * (hauteur + 4);
            const cadrer = (decor) =>
                decor
                    .setOrigin(0.5, 0)
                    .setCrop(0, 250, L, hauteur)
                    .setPosition(L / 2, y - 250);
            cadrer(o.decor(nom, true));
            return {
                y,
                couleurs: cadrer(o.decor(nom)),
                musicien: o.image(nom, 70, y + 104, 2.6),
                notes: fontaine(o, 4),
                eclat: o.eclat(70, y + 90, 0xffd45a),
            };
        });
        const traits = o.forme().fillStyle(0x14091f);
        for (const i of [1, 2]) traits.fillRect(0, i * (hauteur + 4) - 4, L, 4);
        return (p, ms) =>
            lieux.forEach(({ y, couleurs, musicien, notes, eclat }, i) => {
                const debut = 0.08 + i * 0.2;
                const joue = entre(p, debut, debut + 0.08);
                couleurs.setAlpha(joue);
                const tempo = Math.abs(Math.sin(ms / 190 + i)) * joue;
                musicien
                    .setPosition(70, y + 106 - tempo * 12)
                    .setTint(joue > 0.4 ? 0xffffff : 0x77778a);
                eclat((p - debut) / 0.1);
                notes(140, y + 116, ms, joue, 1);
            });
    },
};

/** Avant la dispute : le Silence borde le pays, et c'est doux. @type {Plan} */
export const PAUSE = {
    duree: 7600,
    legende: t(
        'Entre deux notes vit le Silence. Grâce à lui, le pays se repose. Personne ne lui dit merci.'
    ),
    creer(o, scene) {
        o.decor('hurlotte');
        const nuit = o.objet(scene.add.rectangle(L / 2, H / 2, L, H, 0x14204a, 0.5));
        const dormeurs = ['riffbec', 'cornemouette', 'grondin', 'metrognome'].map((nom, i) => ({
            objet: o.image(nom, 40 + i * 68, SOL_Y - 16, 1.7),
            i,
        }));
        const bulles = dormeurs.map(({ i }) => o.texte(52 + i * 68, 0, 'z', 9, '#cfe0ff'));
        const silence = creerSilence(o);
        return (p, ms) => {
            nuit.setAlpha(0.35 + 0.25 * entre(p, 0, 0.3));
            const x = melange(-60, 236, entre(p, 0.02, 0.8));
            const y = 252 + 26 * Math.sin(ms / 900);
            // Il cligne des yeux, l'air content.
            const cligne = ms % 1900 > 1750 ? 0.1 : 0.8;
            silence.placer(x, y, 0.4, cligne);
            dormeurs.forEach(({ objet, i }) => {
                const couche = entre(p, 0.1 + i * 0.16, 0.2 + i * 0.16);
                const saute = Math.abs(Math.sin(ms / 150 + i)) * 12 * (1 - couche);
                objet.setY(SOL_Y - 16 - saute + couche * 4).setRotation(couche * 0.18);
                objet.setScale(1.7, 1.7 * (1 - couche * (0.12 + 0.05 * Math.sin(ms / 500 + i))));
                const vie = (ms / 1900 + i * 0.3) % 1;
                bulles[i].setY(SOL_Y - 40 - vie * 40).setAlpha(couche * (1 - vie));
            });
        };
    },
};

/** La faute de Maestro : il veut jouer sans jamais s'arrêter. @type {Plan} */
export const RATURE = {
    duree: 8200,
    legende: t(
        'Maestro veut toujours plus de notes. Un jour, il raye tous les silences de la partition.'
    ),
    sons: [0, 1, 2, 3, 4, 5].map((i) => [0.17 + i * 0.083, SOUND.SCRATCH]),
    creer(o) {
        o.decor('couchant');
        const partition = creerPartition(o, L / 2, 170, 236);
        const maestro = o.image('maestro', 74, SOL_Y, 3).setOrigin(0.5, 1);
        const baguette = o.image('baguette', 0, 0, 2).setOrigin(0.1, 0.5);
        const silence = creerSilence(o);
        const larme = o.image('pixel', 0, 0, 1.6).setTint(0x8fd0ff);
        const jouer = fontaine(o, 5);
        return (p, ms) => {
            const raye = borner((p - 0.16) / 0.5);
            partition.rayer(raye);
            const signe = partition.signes[Math.min(5, Math.floor(raye * 6))];
            const agit = p > 0.14 && p < 0.68;
            const vise = Math.atan2(signe.y - (SOL_Y - 31), signe.x - 99);
            baguette
                .setPosition(99, SOL_Y - 31)
                .setRotation(agit ? vise + 0.12 * Math.sin(ms / 50) : -0.8);
            maestro.setScale(3, 3 + 0.09 * Math.sin(ms / (agit ? 60 : 200)));
            jouer(74, 320, ms, entre(p, 0.66, 0.74));
            // Il regardait, plein d'espoir. Il s'en va.
            const part = entre(p, 0.76, 1);
            const triste = entre(p, 0.4, 0.62);
            const x = melange(230, L + 60, part);
            const y = 330 + triste * 14 + 4 * Math.sin(ms / 500);
            silence.placer(x, y, 0.42 - triste * 0.08, 1 - triste * 0.6);
            const goutte = (ms / 1100) % 1;
            larme
                .setPosition(x - 12, y + 10 + goutte * 60)
                .setAlpha(triste * (1 - part) * (1 - goutte));
        };
    },
};

/** Le Silence trouve ceux que le bruit a usés. Ce sont les futurs boss. @type {Plan} */
export const RALLIEMENT = {
    duree: 8400,
    legende: t(
        'Chassé, il rallie les objets épuisés par le bruit. « Avec moi, vous aurez enfin la paix. »'
    ),
    sons: [
        [0.16, SOUND.WAVE],
        [0.36, SOUND.WAVE],
        [0.56, SOUND.WAVE],
        [0.84, SOUND.ROAR],
    ],
    creer(o) {
        o.forme().fillStyle(0x0b0713).fillRect(0, 0, L, H);
        const lueur = o.forme();
        const allies = Object.keys(MONDES).map((monde, i) => {
            const { boss } = NIVEAUX.find(({ id }) => id === `${monde}-boss`);
            const [x, y] = [48 + (i % 4) * 64, 196 + Math.floor(i / 4) * 92];
            return {
                x,
                y,
                objet: o.image(`boss-${boss}`, x, y, 0.52).setTint(0x000000),
                yeux: o.image('regard', x, y - 4, 0.3),
            };
        });
        const silence = creerSilence(o);
        return (p, ms) => {
            const grandit = entre(p, 0.1, 0.9);
            silence.placer(L / 2, 80 + 5 * Math.sin(ms / 420), melange(0.4, 1.05, grandit));
            silence.tourner(0.05 * Math.sin(ms / 600));
            lueur.clear();
            allies.forEach(({ x, y, objet, yeux }, i) => {
                const appel = 0.16 + i * 0.05;
                const vient = entre(p, appel, appel + 0.06);
                lueur.fillStyle(0x4a3c9a, 0.35 * vient).fillCircle(x, y, 32);
                // D'abord des ombres et des yeux, puis on les reconnaît.
                yeux.setAlpha(vient * (1 - entre(p, 0.82, 0.88)));
                if (p > 0.84) objet.clearTint();
                else objet.setTint(0x000000);
                objet.setPosition(x + (p > 0.84 ? 1.5 * Math.sin(ms / 24 + i) : 0), y);
            });
        };
    },
};
