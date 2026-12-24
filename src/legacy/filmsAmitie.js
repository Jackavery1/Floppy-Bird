/** La bande se soude en chemin, et Maestro réfléchit. Ces plans suivent certains boss. */
import { playMusic, stopMusic } from '../audio.js';
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { creerPartition, creerSilence, fontaine } from './filmActeurs.js';
import { borner, entre, H, L, melange } from './filmOutils.js';
import { MONDES, NIVEAUX } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const NOMS = Object.keys(MONDES);

/** Quatre amis, un feu, une promesse. @type {Plan} */
const PROMESSE = {
    duree: 7800,
    legende: t(
        'Quatre amis autour d’un feu. Ils se font une promesse : personne ne rentre sans Maestro.'
    ),
    sons: NOMS.slice(0, 4).map((nom, i) => [0.58 + i * 0.05, [nom, i * 2]]),
    creer(o, scene) {
        playMusic('menu');
        o.decor('hurlotte');
        o.objet(scene.add.rectangle(L / 2, H / 2, L, H, 0x0a0a24, 0.55));
        const halo = o.forme();
        const feu = o.forme();
        const amis = NOMS.slice(0, 4).map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.9).setFlipX(i > 1),
            x: [40, 96, 196, 250][i],
            i,
        }));
        const baguette = o.image('baguette', 0, 0, 2);
        const eclat = o.eclat(L / 2, 270, 0xffd45a);
        const etoiles = amis.map(() => o.image('note', 0, 0, 1.6));
        return (p, ms) => {
            const vif = 1 + 0.12 * Math.sin(ms / 70) + 0.08 * Math.sin(ms / 31);
            halo.clear();
            for (const [rayon, alpha] of [
                [150, 0.1],
                [105, 0.14],
                [62, 0.2],
            ])
                halo.fillStyle(0xff9a3c, alpha).fillCircle(L / 2, SOL_Y - 26, rayon * vif);
            feu.clear();
            for (const [couleur, large, haut] of [
                [0xe0482c, 24, 56],
                [0xff9a3c, 17, 40],
                [0xffe59a, 9, 22],
            ]) {
                const penche = 5 * Math.sin(ms / 90 + large);
                feu.fillStyle(couleur).fillTriangle(
                    L / 2 - large,
                    SOL_Y - 6,
                    L / 2 + large,
                    SOL_Y - 6,
                    L / 2 + penche,
                    SOL_Y - 6 - haut * vif
                );
            }
            feu.fillStyle(0x4a2a1a).fillRect(L / 2 - 32, SOL_Y - 8, 64, 9);
            const leve = entre(p, 0.42, 0.56);
            baguette
                .setPosition(L / 2, melange(SOL_Y - 80, 270, leve))
                .setAlpha(entre(p, 0.3, 0.38));
            baguette.setRotation(-0.7 + 0.2 * Math.sin(ms / 240));
            eclat((p - 0.55) / 0.16);
            amis.forEach(({ objet, x, i }) => {
                const bond = p > 0.56 ? Math.abs(Math.sin(ms / 170 + i * 0.4)) * 16 : 0;
                objet.setPosition(x, SOL_Y - 20 - bond - 2 * Math.sin(ms / 420 + i));
                // Chacun ajoute sa note au ciel.
                const vol = entre(p, 0.58 + i * 0.05, 0.76 + i * 0.05);
                etoiles[i].setPosition(
                    melange(x, 84 + i * 40, vol),
                    melange(SOL_Y - 50, 110 + (i % 2) * 26, vol)
                );
                etoiles[i].setAlpha(vol > 0 ? 1 : 0);
            });
        };
    },
};

/** À sept, la leçon du début, en mieux. @type {Plan} */
const REPETITION = {
    duree: 7600,
    legende: t(
        'À sept, ils refont la leçon de Maestro. Cette fois, plus personne ne se cogne. Ou presque.'
    ),
    sons: [
        [0.46, SOUND.BUMP],
        [0.62, SOUND.LAUGH],
    ],
    creer(o) {
        o.decor('couchant');
        const centres = [250, 190, 280, 210, 260, 220];
        const pas = 150;
        const defile = (ms) => ms * 0.115 - 110;
        const hauteur = (ms) => {
            const place = borner((defile(ms) + 10) / (pas * 5)) * 5;
            const i = Math.min(4, Math.floor(place));
            return melange(centres[i], centres[i + 1], (1 - Math.cos((place - i) * Math.PI)) / 2);
        };
        const colonnes = centres.map((y) => o.colonne(0, y, 130));
        const file = NOMS.slice(0, 7).map((nom, i) => ({ objet: o.image(nom, 0, 0, 1.25), i }));
        const eclat = o.eclat(150, 150, 0xffd45a);
        // Boulonbat rate le troisième pilier : il passe par le sol et rattrape la file.
        const choc = 3500;
        return (p, ms) => {
            colonnes.forEach((paire, i) =>
                paire.forEach((c) => c.setX(150 + i * pas - defile(ms)))
            );
            for (const { objet, i } of file) {
                const retard = i * 230;
                const x = melange(-160, 196, entre(p, 0, 0.16)) - retard * 0.115;
                let y = hauteur(ms - retard) + 3 * Math.sin(ms / 100 + i);
                let angle = 0;
                if (i === 1 && ms > choc) {
                    const chute = borner((ms - choc) / 700);
                    const retour = entre(ms, choc + 1300, choc + 2300);
                    y = melange(melange(y, SOL_Y - 12, chute * chute), y, retour);
                    angle = chute * Math.PI * 2;
                }
                objet.setPosition(x, y).setRotation(angle);
            }
            eclat((ms - choc) / 700);
        };
    },
};

/** Il a le temps de relire sa partition. @type {Plan} */
const REMORDS = {
    duree: 7600,
    legende: t(
        'Dans sa cage, Maestro relit sa partition. Tous ces silences rayés… Il comprend enfin.'
    ),
    sons: [[0.6, SOUND.SCRATCH]],
    creer(o) {
        o.decor('silence');
        const silence = creerSilence(o);
        const cage = o.image('cage', L / 2, 372, 1.9);
        const maestro = o.image('maestro', L / 2, 410, 2.7);
        const barreaux = o.image('barreaux', L / 2, 364, 1.9);
        const partition = creerPartition(o, L / 2, 190, 210);
        partition.rayer(1);
        const larme = o.image('pixel', 0, 0, 1.8).setTint(0x8fd0ff);
        return (p, ms) => {
            for (const objet of [cage, barreaux]) objet.setX(L / 2 + 2 * Math.sin(ms / 600));
            // Il efface une rature du bout de l'aile.
            const efface = entre(p, 0.58, 0.8);
            partition.rayer(1 - efface / 6);
            const soupir = Math.sin(ms / 520);
            maestro.setScale(2.7, 2.7 - 0.12 * entre(p, 0.3, 0.5) + 0.05 * soupir);
            const goutte = (ms / 1500) % 1;
            larme.setPosition(L / 2 + 26, 380 + goutte * 60);
            larme.setAlpha(entre(p, 0.3, 0.4) * (1 - efface) * (1 - goutte));
            // Dans un coin, le Silence l'a vu faire.
            silence.placer(244, 74 + 3 * Math.sin(ms / 400), 0.42, p > 0.82 ? 0.9 : 0.3);
        };
    },
};

/** Les douze victoires : chaque boss a lâché prise, et son lieu rejoue. @type {Plan} */
const VICTOIRES = {
    duree: 8200,
    legende: t('Douze boss battus, douze lieux réveillés. Et chaque boss dort enfin tranquille.'),
    sons: NOMS.flatMap((nom, i) => [
        [0.07 + i * 0.055, SOUND.BUMP],
        [0.09 + i * 0.055, [nom, i % 8]],
    ]),
    creer(o) {
        o.forme().fillStyle(0x1a1230).fillRect(0, 0, L, H);
        const cadres = o.forme();
        const cases = NOMS.map((monde, i) => {
            const { boss } = NIVEAUX.find(({ id }) => id === `${monde}-boss`);
            const [x, y] = [52 + (i % 3) * 92, 72 + Math.floor(i / 3) * 104];
            cadres.fillStyle(0x3a2a5c).fillRect(x - 42, y - 48, 84, 96);
            cadres.lineStyle(2, 0xffd45a).strokeRect(x - 42, y - 48, 84, 96);
            return {
                x,
                y,
                boss: o.image(`boss-${boss}`, x, y - 8, 0.52),
                heros: o.image(monde, 0, 0, 1.1),
                eclat: o.eclat(x, y - 8, 0xffd45a),
                dodo: o.texte(x + 26, y - 30, 'z', 9, '#cfe0ff'),
                debut: 0.04 + i * 0.055,
            };
        });
        return (p, ms) =>
            cases.forEach(({ x, y, boss, heros, eclat, dodo, debut }, i) => {
                const coup = borner((p - debut) / 0.06);
                const battu = entre(p, debut + 0.04, debut + 0.08);
                boss.setScale(0.52, 0.52 * (1 - battu * (0.24 + 0.03 * Math.sin(ms / 400 + i))));
                boss.setPosition(
                    x + (coup > 0 && coup < 1 ? 3 * Math.sin(ms / 12) : 0),
                    y - 8 + battu * 6
                );
                heros.setPosition(
                    x - 30 + 26 * Math.sin(Math.PI * coup),
                    y + 32 - 20 * Math.sin(Math.PI * coup)
                );
                heros.setAlpha(entre(p, debut - 0.03, debut));
                eclat((p - debut - 0.03) / 0.1);
                const vie = (ms / 1700 + i * 0.21) % 1;
                dodo.setY(y - 24 - vie * 18).setAlpha(battu * (1 - vie));
            });
    },
};

/** Le chemin se voit du haut : la troupe, note après note. @type {Plan} */
export const UNISSON = {
    duree: 9000,
    legende: t(
        'Les douze jouent ensemble. Puis ils s’arrêtent : une mesure, rien que pour le Silence.'
    ),
    sons: [
        ...NOMS.map((nom, i) => [0.04 + i * 0.03, [nom, i % 8]]),
        [0.42, () => stopMusic(0.2)],
        [0.86, () => playMusic('menu')],
    ],
    creer(o) {
        playMusic('menu', { restart: true });
        o.decor('silence');
        const silence = creerSilence(o);
        const troupe = NOMS.map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.4),
            x: 30 + (i % 6) * 46,
            y: SOL_Y - 56 + Math.floor(i / 6) * 38,
            i,
        }));
        const jouer = fontaine(o, 9);
        const coeur = o.image('coeur', 0, 0, 2);
        return (p, ms) => {
            const joue = 1 - entre(p, 0.4, 0.46);
            for (const { objet, x, y } of troupe)
                objet.setPosition(x, y - Math.abs(Math.sin(ms / 190)) * 13 * joue);
            jouer(L / 2, 340, ms, joue, 1.5);
            // La colère retombe : il reprend sa vraie taille.
            const apaise = entre(p, 0.5, 0.84);
            const tremble = (1 - apaise) * 3 * Math.sin(ms / 28);
            const y = melange(150, 236, apaise) + 5 * Math.sin(ms / 520);
            const surpris = p > 0.44 && p < 0.56 ? 1.15 : 0.85;
            silence.placer(L / 2 + tremble, y, melange(1.7, 0.45, apaise), surpris);
            const vie = borner((p - 0.84) / 0.14);
            coeur.setPosition(L / 2, 200 - vie * 50).setAlpha(vie > 0 ? 1 - vie : 0);
        };
    },
};

/** Plans ajoutés après le film de passage d'un boss, ou avant pour le dernier. */
export const APRES = {
    'escarbille-boss': [PROMESSE],
    'orguepe-boss': [REPETITION],
    'xylofaon-boss': [REMORDS],
};
export const AVANT = { 'metrognome-boss': [VICTOIRES] };
