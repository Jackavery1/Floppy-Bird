/* eslint max-lines: off -- des plans, pas de la logique */
/**
 * La fin : le Silence retrouve sa place, chacun retrouve sa vie… et un vieil ami de Maestro
 * raconte ce que Maestro avait oublié de dire.
 */
import { playMusic } from '../audio.js';
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { HIDDEN_BIRD_SCORE } from '../hiddenBird.js';
import { createBirdSpriteSheet } from '../textures/birdTextures.js';
import { creerSilence, fontaine, jouerNumero, titreDuJeu } from './filmActeurs.js';
import { UNISSON } from './filmsAmitie.js';
import { borner, entre, H, L, melange } from './filmOutils.js';
import { MONDES, NIVEAUX } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const NOMS = Object.keys(MONDES);
const PIED = SOL_Y - 22;
const COULEURS_FETE = [0xff4d6d, 0xffd45a, 0x5ff2ff, 0xc9f26b];

/** Floppy, qui bat des ailes. */
export function creerFloppy(o, scene) {
    createBirdSpriteSheet(scene, 'classic');
    const oiseau = o.objet(scene.add.sprite(0, 0, 'bird-sheet-classic', 1));
    return (x, y, echelle, ms, angle = 0) => {
        oiseau.setPosition(x, y).setScale(echelle).setRotation(angle);
        oiseau.setFrame(Math.floor(ms / 90) % 3);
        return oiseau;
    };
}

/** @type {Plan} */
const LIBERATION = {
    duree: 7800,
    legende: t('Le Silence ouvre la cage. Riffbec tend la baguette à Maestro… qui la lui rend.'),
    creer(o) {
        playMusic('menu');
        o.decor('silence');
        const aube = o.decor('aube');
        const silence = creerSilence(o);
        const eclats = [
            [100, 160],
            [190, 210],
            [144, 250],
            [120, 220],
        ].map(([x, y], i) => ({ jouer: o.eclat(x, y, COULEURS_FETE[i]), a: 0.08 + i * 0.035 }));
        const cage = o.image('cage', 0, 0, 1.4);
        const maestro = o.image('maestro', 0, 0, 2.4).setOrigin(0.5, 1);
        const barreaux = o.image('barreaux', 0, 0, 1.4);
        const riffbec = o.image('riffbec', 0, 0, 2);
        const baguette = o.image('baguette', 0, 0, 1.8).setOrigin(0.1, 0.5);
        const amis = Object.keys(MONDES)
            .filter((nom) => nom !== 'riffbec')
            .map((nom, i) => ({
                objet: o.image(nom, 0, 0, 1.2),
                x: 24 + ((i * 47) % 250),
                y: 120 + ((i * 53) % 150),
                i,
            }));
        const coeur = o.image('coeur', 0, 0, 2);
        return (p, ms) => {
            aube.setAlpha(entre(p, 0.12, 0.3));
            silence.placer(
                melange(L / 2, 246, entre(p, 0.02, 0.18)),
                melange(236, 262, entre(p, 0.02, 0.18)) + 4 * Math.sin(ms / 500),
                0.42,
                ms % 2300 > 2150 ? 0.1 : 0.85
            );
            for (const { jouer, a } of eclats) jouer((p - a) / 0.12);
            const chute = borner((p - 0.2) / 0.14);
            const y = melange(-160, SOL_Y - 66, chute * chute);
            const ouvre = entre(p, 0.38, 0.46);
            for (const morceau of [cage, barreaux])
                morceau.setPosition(212, y).setAlpha(p > 0.2 ? 1 - ouvre : 0);
            maestro.setPosition(212, p < 0.36 ? y + 58 : SOL_Y).setAlpha(p > 0.2 ? 1 : 0);
            maestro.setFlipX(true);
            const vient = entre(p, 0.4, 0.52);
            riffbec.setPosition(melange(-40, 96, vient), PIED - Math.abs(Math.sin(ms / 200)) * 6);
            // Tendue, puis rendue : la baguette change de main pour de bon.
            const offre = entre(p, 0.56, 0.64) * (1 - entre(p, 0.76, 0.84));
            baguette.setPosition(
                melange(riffbec.x + 24, 176, offre),
                melange(riffbec.y, SOL_Y - 46, offre)
            );
            baguette.setRotation(melange(-0.7, -1.4, offre)).setAlpha(vient);
            const vie = borner((p - 0.82) / 0.16);
            coeur.setPosition(154, 380 - vie * 60).setAlpha(vie > 0 ? 1 - vie : 0);
            for (const { objet, x, y: haut, i } of amis) {
                const arrive = entre(p, 0.3 + i * 0.012, 0.5 + i * 0.012);
                objet.setPosition(x, melange(H + 40, haut, arrive) + 6 * Math.sin(ms / 240 + i));
            }
        };
    },
};

/** Le miroir de l'ouverture : les élèves volent, le maître regarde. @type {Plan} */
const HERITAGE = {
    duree: 9000,
    legende: t(
        'Chaque dimanche, ils volent ensemble. Maestro admire. Au loin passe une silhouette…'
    ),
    creer(o, scene) {
        playMusic('jeu', { restart: true });
        o.decor('couchant');
        createBirdSpriteSheet(scene, 'classic');
        // Une ombre devant le soleil : quelqu'un d'autre vole encore.
        const ombre = o.objet(scene.add.sprite(0, 0, 'bird-sheet-classic', 1)).setTint(0x1a1230);
        const centres = [250, 190, 280, 200, 260, 210, 270, 220];
        const pas = 150;
        const defile = (ms) => ms * 0.115 - 110;
        const hauteur = (ms) => {
            const place = borner((defile(ms) + 10) / (pas * 7)) * 7;
            const i = Math.min(6, Math.floor(place));
            const part = (1 - Math.cos((place - i) * Math.PI)) / 2;
            return melange(centres[i], centres[i + 1], part);
        };
        const colonnes = centres.map((y) => o.colonne(0, y, 124));
        const file = ['riffbec', ...Object.keys(MONDES).slice(1, 6)].map((nom, i) => ({
            objet: o.image(nom, 0, 0, i ? 1.1 : 1.5),
            i,
        }));
        const baguette = o.image('baguette', 0, 0, 1.4).setOrigin(0.1, 0.5);
        const reste = Object.keys(MONDES)
            .slice(6)
            .map((nom, i) => o.image(nom, 104 + i * 34, SOL_Y - 14, 1.1));
        const maestro = o.image('maestro', 48, SOL_Y, 2.2).setOrigin(0.5, 1);
        const coeurs = [0, 1, 2].map(() => o.image('coeur', 0, 0, 1.2));
        return (p, ms) => {
            colonnes.forEach((paire, i) =>
                paire.forEach((c) => c.setX(150 + i * pas - defile(ms)))
            );
            for (const { objet, i } of file) {
                const retard = i * 260;
                const x = melange(-80, 160, entre(p, 0, 0.14)) - retard * 0.115;
                objet.setPosition(x, hauteur(ms - retard) + 3 * Math.sin(ms / 100 + i));
            }
            const [{ objet: tete }] = file;
            baguette.setPosition(tete.x + 18, tete.y).setRotation(-0.6);
            reste.forEach((ami, i) => ami.setY(SOL_Y - 14 - Math.abs(Math.sin(ms / 180 + i)) * 7));
            maestro.setScale(2.2, 2.2 + 0.07 * Math.sin(ms / 170));
            coeurs.forEach((coeur, i) => {
                const vie = (ms / 1500 + i * 0.33) % 1;
                coeur.setPosition(58 + 6 * Math.sin(vie * 7 + i), SOL_Y - 70 - vie * 50);
                coeur.setAlpha(1 - vie);
            });
            const passe = borner((p - 0.66) / 0.3);
            ombre
                .setPosition(melange(-30, L + 30, passe), 296 - 16 * Math.sin(passe * 14))
                .setScale(0.6);
        };
    },
};

const CASE = { l: 132, h: 142 };
const REDUIT = CASE.l / L;

/** Six lieux en vignettes : chacun chez soi, avec son ancien boss. @returns {Plan} */
const chezEux = (noms, legende) => ({
    duree: 8200,
    legende,
    creer(o) {
        o.forme().fillStyle(0x14091f).fillRect(0, 0, L, H);
        const cases = noms.map((monde, i) => {
            const { boss } = NIVEAUX.find(({ id }) => id === `${monde}-boss`);
            const [x, y] = [8 + (i % 2) * 140, 10 + Math.floor(i / 2) * 150];
            const haut = H - CASE.h / REDUIT;
            o.decor(monde)
                .setOrigin(0, 0)
                .setCrop(0, haut, L, H - haut)
                .setScale(REDUIT)
                .setPosition(x, y - haut * REDUIT);
            const sol = y + (SOL_Y - haut) * REDUIT;
            const voile = o.forme().fillStyle(0x14091f).fillRect(x, y, CASE.l, CASE.h);
            return {
                monde,
                x,
                sol,
                voile,
                boss: o.image(`boss-${boss}`, x + 98, sol - 34, 0.5),
                acteur: o.image(monde, 0, 0),
                notes: fontaine(o, 3),
                i,
            };
        });
        return (p, ms) =>
            cases.forEach(({ monde, x, sol, voile, boss, acteur, notes, i }) => {
                const ouvre = entre(p, 0.03 + i * 0.07, 0.1 + i * 0.07);
                voile.setAlpha(1 - ouvre);
                const envers = monde === 'contrebasset' ? 26 : 0;
                jouerNumero(acteur, monde, ms, x + 42, sol - 18 - envers, 1.35, i * 0.3);
                // Le boss marque le temps, à sa façon.
                const tempo = Math.sin(ms / 240 + i);
                boss.setScale(0.5 - 0.02 * tempo, 0.5 + 0.03 * tempo).setY(sol - 34 - tempo);
                for (const objet of [boss, acteur]) objet.setAlpha(ouvre);
                notes(x + 62, sol - 40, ms + i * 400, ouvre * 0.9, 0.7);
            });
    },
});

/** Autrefois, en couleurs passées : le grand Maestro apprenait. @type {Plan} */
const SOUVENIR = {
    duree: 9400,
    legende: t(
        'Floppy, un vieil ami ! C’est lui qui a appris à Maestro à voler. Entre des tuyaux.'
    ),
    sons: [
        [0.3, SOUND.BUMP],
        [0.52, SOUND.BUMP],
        [0.78, SOUND.RIFF],
    ],
    creer(o, scene) {
        o.decor('couchant');
        const xs = [250, 420, 590, 760, 930, 1100];
        const centres = [240, 290, 220, 270, 230, 260];
        const tuyaux = xs.map((_, i) => {
            const g = o.forme();
            const dessiner = (haut, bas, col) => {
                g.fillStyle(0x3a2a22).fillRect(-24, haut, 48, bas - haut);
                g.fillStyle(0xb8794a).fillRect(-21, haut, 42, bas - haut);
                g.fillStyle(0xe0ab78).fillRect(-15, haut, 7, bas - haut);
                g.fillStyle(0x3a2a22).fillRect(-29, col, 58, 22);
                g.fillStyle(0xc98a58).fillRect(-26, col + 3, 52, 16);
            };
            dessiner(-10, centres[i] - 62, centres[i] - 84);
            dessiner(centres[i] + 62, SOL_Y, centres[i] + 62);
            return g;
        });
        const maestro = o.image('maestro-vol', 0, 0, 1.25);
        const floppy = creerFloppy(o, scene);
        const chocs = [0.3, 0.52].map((a) => ({ a, eclat: o.eclat(118, 200, 0xfff0b8) }));
        const etoiles = [0, 1, 2].map(() => o.image('pixel', 0, 0, 1.6).setTint(0xffe9a8));
        // Un voile sépia : c'était il y a longtemps.
        o.objet(scene.add.rectangle(L / 2, H / 2, L, H, 0xc08a4a, 0.3));
        const date = o.texte(L / 2, 84, t('Il y a longtemps…'), 11, '#ffffff');
        return (p, ms) => {
            tuyaux.forEach((g, i) => g.setX(xs[i] - ms * 0.085));
            // Lui passe toujours au milieu.
            const place =
                borner((196 + ms * 0.085 - xs[0]) / 170 / (xs.length - 1)) * (xs.length - 1);
            const i = Math.min(xs.length - 2, Math.floor(place));
            const guide = melange(centres[i], centres[i + 1], entre(place - i, 0.15, 0.85));
            // Floppy passe sans regarder, puis revient pousser son élève.
            const aide = entre(p, 0.64, 0.74);
            floppy(melange(196, 82, aide), melange(guide, guide + 6, aide), 1.1, ms, -0.1);
            let y = guide + 10 * Math.sin(ms / 130);
            let angle = 0.12 * Math.sin(ms / 130);
            let sonne = 0;
            for (const { a, eclat } of chocs) {
                const chute = borner((p - a) / 0.16);
                eclat((p - a) / 0.1);
                if (chute <= 0 || chute >= 1) continue;
                y += Math.sin(Math.PI * chute) * (SOL_Y - 30 - guide);
                angle = chute * Math.PI * 2;
                sonne = 1;
            }
            const x = melange(104, 122, aide);
            maestro.setPosition(x, melange(y, guide, aide)).setRotation(angle * (1 - aide));
            etoiles.forEach((etoile, i) => {
                const tour = ms / 160 + i * 2.1;
                etoile
                    .setPosition(x + 24 * Math.cos(tour), y - 22 + 7 * Math.sin(tour))
                    .setAlpha(sonne);
            });
            date.setAlpha(entre(p, 0.02, 0.08) * (1 - entre(p, 0.3, 0.36)));
        };
    },
};

/** Le maître devient tout rouge, les élèves n'en peuvent plus. @type {Plan} */
const GENE = {
    duree: 8200,
    legende: t('Maestro avait oublié d’en parler. Ses élèves, eux, ne l’oublieront plus jamais.'),
    sons: [0.34, 0.5, 0.66, 0.82].map((part) => [part, SOUND.LAUGH]),
    creer(o, scene) {
        o.decor('couchant');
        const eleves = NOMS.map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.45),
            x: 26 + (i % 6) * 47,
            y: i < 6 ? 236 : SOL_Y - 14,
            // Ceux du bas se roulent par terre, chacun son tour.
            roule: i >= 6 && i % 2 === 0,
            i,
        }));
        const estrade = o.forme();
        estrade
            .fillStyle(0x1a1230)
            .fillRect(0, 254, L, 12)
            .fillStyle(0xffd45a)
            .fillRect(0, 254, L, 3);
        const maestro = o.image('maestro', L / 2, SOL_Y - 44, 2.8).setOrigin(0.5, 1);
        const gouttes = [0, 1, 2].map(() => o.image('pixel', 0, 0, 1.8).setTint(0x8fd0ff));
        const floppy = creerFloppy(o, scene);
        const rires = [0, 1, 2, 3].map((i) => o.texte(0, 0, 'HA', 9 + (i % 2) * 3, '#ffffff'));
        return (p, ms) => {
            const gene = entre(p, 0.16, 0.4);
            const vert = Math.round(melange(255, 120, gene));
            maestro.setTint((255 << 16) | (vert << 8) | vert);
            // Il se tasse et regarde ailleurs.
            maestro.setScale(2.8 * (ms % 2400 > 1200 ? 1 : -1), 2.8 * (1 - gene * 0.16));
            gouttes.forEach((goutte, i) => {
                const vie = (ms / 900 + i / 3) % 1;
                goutte.setPosition(L / 2 + (i - 1) * 34, 320 + vie * vie * 60);
                goutte.setAlpha(gene * (1 - vie));
            });
            floppy(melange(-40, 62, entre(p, 0, 0.14)), 330 + 12 * Math.sin(ms / 240), 1.5, ms);
            const rire = entre(p, 0.3, 0.42);
            for (const { objet, x, y, roule, i } of eleves) {
                const secousse = Math.abs(Math.sin(ms / 75 + i * 1.7)) * 7 * rire;
                const tourne = roule && p > 0.46 ? Math.sin(ms / 260 + i) * 1.5 : 0;
                objet.setPosition(x + tourne * 10, y - (tourne ? 0 : secousse)).setRotation(tourne);
            }
            rires.forEach((texte, i) => {
                const vie = (ms / 1300 + i * 0.27) % 1;
                texte.setPosition(44 + i * 66 + 8 * Math.sin(vie * 6), 206 - vie * 70);
                texte.setAlpha(rire * (1 - vie));
            });
        };
    },
};

/** Le titre, avec tout le monde. @type {Plan} */
const RIDEAU = {
    duree: 10000,
    legende: t('Floppy vole encore, en mode sans fin. On dit qu’à {n} points, il vient te voir.', {
        n: HIDDEN_BIRD_SCORE,
    }),
    creer(o, scene) {
        playMusic('jeu', { restart: true });
        o.decor('aube');
        const titre = titreDuJeu(o, 104);
        const maestro = o.image('maestro', L / 2, 322, 2.5).setOrigin(0.5, 1);
        const silence = creerSilence(o);
        const troupe = NOMS.map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.6),
            x: 28 + (i % 6) * 46,
            y: SOL_Y - 58 + Math.floor(i / 6) * 40,
            i,
        }));
        const floppy = creerFloppy(o, scene);
        const jouer = fontaine(o, 9);
        const eclats = COULEURS_FETE.map((couleur, i) =>
            o.eclat(50 + i * 62, 170 + (i % 2) * 40, couleur)
        );
        return (p, ms) => {
            for (const { objet, x, y, i } of troupe) {
                const vient = entre(p, 0.02 + i * 0.012, 0.14 + i * 0.012);
                const saut = Math.abs(Math.sin(ms / 200 + (i % 2) * 1.57)) * 14;
                objet.setPosition(melange(i % 2 ? L + 40 : -40, x, vient), y - saut);
            }
            maestro.setScale(2.5, 2.5 + 0.08 * Math.sin(ms / 200));
            // Il est de la fête : tous les autres se taisent quand c'est à lui.
            silence.placer(240, 286 + 6 * Math.sin(ms / 420), 0.36, ms % 2100 > 1950 ? 0.1 : 0.9);
            jouer(L / 2, 300, ms, 0.9, 1.3);
            const vole = entre(p, 0.16, 0.26);
            titre(vole, entre(p, 0.24, 0.32));
            eclats.forEach((eclat, i) => eclat(((ms / 1500 + i * 0.25) % 1) * 1.2));
            const passe = borner((p - 0.42) / 0.5);
            floppy(
                melange(-40, L + 50, passe),
                196 - 40 * Math.sin(passe * Math.PI),
                1.3,
                ms,
                -0.1
            );
        };
    },
};

export const FINALE = [
    UNISSON,
    LIBERATION,
    chezEux(
        NOMS.slice(0, 6),
        t('Chacun rentre chez soi. La scène, l’usine, le volcan : tout rejoue, comme avant.')
    ),
    chezEux(
        NOMS.slice(6),
        t('Les boss aussi ont retrouvé une place. Coucou a même droit à sa sieste.')
    ),
    HERITAGE,
    SOUVENIR,
    GENE,
    RIDEAU,
];
