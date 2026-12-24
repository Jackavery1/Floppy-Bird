/* eslint max-lines: off -- des plans, pas de la logique */
/**
 * Le film d'ouverture, sans dialogue. On rencontre le pays, le maître et ses élèves, dont certains
 * font les pitres. Puis le Silence arrive, et le ton change : chacun est perdu, Riffbec a une mission.
 */
import { playMusic, stopMusic } from '../audio.js';
import { t } from '../i18n.js';
import { borner, entre, H, L, melange, respirer } from './filmOutils.js';
import { MONDES } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const GRIS = 0x77778a;
const OR = 0xffd45a;
const COULEURS = [0xffd45a, 0xff4d6d, 0x5ff2ff, 0xc9f26b];

/** Des notes qui montent d'un point et s'effacent, tant que `force` n'est pas nulle. */
function fontaine(o, nombre = 6) {
    const notes = Array.from({ length: nombre }, () => o.image('note', 0, 0));
    return (x, y, ms, force = 1, echelle = 1.1) =>
        notes.forEach((note, i) => {
            const vie = (ms / 1700 + i / nombre) % 1;
            note.setPosition(x + ((i * 37) % 64) - 32 + 10 * Math.sin(vie * 6 + i), y - vie * 130);
            note.setScale(echelle).setAlpha(force * Math.min(1, vie * 6) * (1 - vie));
        });
}

/** Trois lieux, un musicien dans chacun : on comprend que la musique fait vivre le pays. @type {Plan} */
const PAYS = {
    duree: 8400,
    legende: t('Décibec. Ici, la musique fait vivre chaque lieu, même très tôt le matin.'),
    creer(o) {
        playMusic('menu');
        const lieux = ['xylofaon', 'grondin', 'orguepe'].map((nom) => ({
            decor: o.decor(nom),
            musicien: o.image(nom, 0, 0, 2.6),
        }));
        const jouer = fontaine(o);
        return (p, ms) => {
            // Un arrêt sur chaque lieu, puis on glisse vers le suivant.
            const place = entre(p, 0.28, 0.36) + entre(p, 0.62, 0.7);
            lieux.forEach(({ decor, musicien }, i) => {
                const x = L / 2 + (i - place) * L;
                decor.setX(x);
                const tempo = Math.abs(Math.sin(ms / 190));
                musicien.setPosition(x, SOL_Y - 34 - tempo * 14);
                musicien.setScale(2.6 + tempo * 0.12, 2.6 - tempo * 0.12);
            });
            const ici = Math.round(place);
            jouer(L / 2 + (ici - place) * L, SOL_Y - 70, ms, 1 - 2 * Math.abs(ici - place), 1.4);
        };
    },
};

/** Le maître lève sa baguette et la couleur part d'elle. @type {Plan} */
const MAESTRO = {
    duree: 6600,
    legende: t('Maestro la dirige d’un coup de baguette. C’est le meilleur. Il le dit souvent.'),
    creer(o) {
        o.decor('couchant', true);
        const couleurs = o.decor('couchant');
        const maestro = o.image('maestro', 104, SOL_Y, 4).setOrigin(0.5, 1);
        const baguette = o.image('baguette', 0, 0, 2.4).setOrigin(0.1, 0.5);
        const eclats = COULEURS.map((couleur, i) => o.eclat(172, 350 - i * 26, couleur));
        const jouer = fontaine(o, 7);
        const cercles = o.forme();
        return (p, ms) => {
            const leve = entre(p, 0.16, 0.3);
            const mesure = leve * Math.sin(ms / 230) * 0.5;
            baguette.setPosition(138, melange(420, 406, leve));
            baguette.setRotation(melange(0.3, -0.9, leve) + mesure);
            maestro.setScale(4, 4 + 0.1 * Math.sin(ms / 230));
            couleurs.setAlpha(entre(p, 0.3, 0.5));
            maestro.setTint(p < 0.34 ? 0x9999aa : 0xffffff);
            eclats.forEach((eclat, i) => eclat((p - 0.28 - i * 0.06) / 0.16));
            cercles.clear();
            for (const debut of [0.3, 0.38, 0.46]) {
                const part = (p - debut) / 0.24;
                if (part <= 0 || part >= 1) continue;
                cercles.lineStyle(5, OR, 1 - part).strokeCircle(166, 366, 20 + part * 260);
            }
            jouer(186, 350, ms, entre(p, 0.42, 0.54), 1.3);
        };
    },
};

/**
 * Le numéro de chacun, en boucle : décalage, angle et taille selon le temps. `v` va de 0 à 1.
 * @type {Record<string, (v: number, ms: number) => { x?: number, y?: number, angle?: number, sx?: number, sy?: number }>}
 */
const NUMEROS = {
    // Il salue, glisse et s'étale.
    riffbec: (v) => {
        const chute = entre(v, 0.45, 0.6) - entre(v, 0.85, 0.95);
        return { x: chute * 12, y: chute * 6, angle: chute * 1.7 };
    },
    boulonbat: (_v, ms) => ({
        y: -Math.abs(Math.sin(ms / 70)) * 7,
        angle: 0.25 * Math.sin(ms / 70),
    }),
    escarbille: (v) => {
        const souffle = Math.sin(Math.PI * borner(v * 2.4));
        return { sx: 1 + souffle * 0.35, sy: 1 + souffle * 0.35, y: -souffle * 8 };
    },
    // Elle prend son élan, puis hurle.
    hurlotte: (v, ms) => {
        const cri = v > 0.5 && v < 0.85 ? 1 : 0;
        const elan = entre(v, 0.2, 0.5) * (1 - cri);
        return {
            x: cri * 3 * Math.sin(ms / 16),
            sx: 1 - elan * 0.2 + cri * 0.3,
            sy: 1 + elan * 0.2,
        };
    },
    grondin: (_v, ms) => ({ y: 8, angle: 1.4, sy: 1 + 0.1 * Math.sin(ms / 420) }),
    orguepe: (_v, ms) => ({ x: 15 * Math.sin(ms / 210), y: -9 + 8 * Math.sin(ms / 105) }),
    theremite: (_v, ms) => ({ y: -16 + 9 * Math.sin(ms / 300), angle: 0.35 * Math.sin(ms / 390) }),
    accordillo: (v) => ({ x: -46 + 92 * v, angle: v * 14, sx: 0.85, sy: 0.85 }),
    // Un saut réussi, un saut raté.
    xylofaon: (v) => {
        const saut = v < 0.4 ? Math.sin((v / 0.4) * Math.PI) * 26 : 0;
        const rate = entre(v, 0.45, 0.55) - entre(v, 0.85, 0.95);
        return { y: rate * 8 - saut, sy: 1 - rate * 0.5, sx: 1 + rate * 0.3 };
    },
    cornemouette: (v) => {
        const gonfle = entre(v, 0, 0.6) - entre(v, 0.6, 0.68);
        return { sx: 1 + gonfle * 0.55, sy: 1 + gonfle * 0.55, y: -gonfle * 12 };
    },
    contrebasset: (_v, ms) => ({ y: -26, angle: Math.PI + 0.12 * Math.sin(ms / 260) }),
    metrognome: (_v, ms) => ({ angle: Math.sin(ms / 318) > 0 ? 0.28 : -0.28 }),
};

/** Six élèves entrent un par un, avec leur nom et leur numéro. @returns {Plan} */
const presenter = (noms, legende) => ({
    duree: 7000,
    legende,
    creer(o) {
        o.decor('couchant');
        const estrades = o.forme();
        const places = noms.map((nom, i) => {
            const [x, y] = [82 + (i % 2) * 124, 158 + Math.floor(i / 2) * 116];
            // Une petite scène par élève, sous son projecteur.
            estrades.fillStyle(0xfff0b8, 0.13);
            estrades.fillTriangle(x, y - 84, x - 54, y + 22, x + 54, y + 22);
            estrades.fillStyle(0x1a1230).fillRect(x - 54, y + 22, 108, 22);
            estrades.fillStyle(0xffd45a).fillRect(x - 54, y + 22, 108, 3);
            return {
                x,
                y,
                numero: NUMEROS[nom],
                acteur: o.image(nom, x, y, 2.2),
                eclat: o.eclat(x, y, COULEURS[i % COULEURS.length]),
                titre: o.texte(x, y + 35, MONDES[nom].nom, 8, '#ffffff'),
            };
        });
        return (p, ms) =>
            places.forEach(({ x, y, numero, acteur, eclat, titre }, i) => {
                const debut = 0.02 + i * 0.085;
                const entree = entre(p, debut, debut + 0.05);
                const {
                    x: dx = 0,
                    y: dy = 0,
                    angle = 0,
                    sx = 1,
                    sy = 1,
                } = numero((ms / 1700 + i * 0.3) % 1, ms);
                acteur.setPosition(x + dx, y + dy).setRotation(angle);
                acteur.setScale(2.2 * sx * entree, 2.2 * sy * entree);
                titre.setAlpha(entree);
                eclat((p - debut) / 0.08);
            });
    },
});

const PRESENTATIONS = [
    presenter(
        Object.keys(NUMEROS).slice(0, 6),
        t('Voici ses élèves. Ils ont tous un don. On cherche encore lequel.')
    ),
    presenter(
        Object.keys(NUMEROS).slice(6),
        t('Ils répètent ensemble tous les jours. Le pays a fini par s’habituer.')
    ),
];

/** Il passe entre les piliers sans effort, les élèves n'en perdent rien. @type {Plan} */
const LECON = {
    duree: 7000,
    legende: t(
        'Maestro leur montre comment voler entre les piliers. Facile, quand on est Maestro.'
    ),
    creer(o) {
        o.decor('couchant');
        const centres = [250, 180, 290, 200, 260, 220];
        const pas = 150;
        const defile = (ms) => ms * 0.115 - 130;
        const hauteur = (ms) => {
            const place = borner((defile(ms) + 10) / (pas * 5)) * 5;
            const i = Math.min(4, Math.floor(place));
            const part = (1 - Math.cos((place - i) * Math.PI)) / 2;
            return melange(centres[i], centres[i + 1], part);
        };
        const colonnes = centres.map((y) => o.colonne(0, y, 120));
        const eleves = o.eleves();
        const coeurs = eleves.map(() => o.image('coeur', 0, 0));
        const trace = Array.from({ length: 16 }, () => o.image('pixel', 0, 0).setTint(0xffe9a8));
        const maestro = o.image('maestro-vol', 0, 0, 1.6);
        return (p, ms) => {
            colonnes.forEach((paire, i) =>
                paire.forEach((c) => c.setX(110 + i * pas - defile(ms)))
            );
            const x = melange(-60, 120, entre(p, 0, 0.14)) + 260 * entre(p, 0.9, 1);
            maestro.setPosition(x, hauteur(ms) + Math.sin(ms / 90) * 2);
            maestro.setRotation((hauteur(ms + 60) - hauteur(ms - 60)) * 0.012);
            trace.forEach((point, i) => {
                const avant = (i + 2) * 95;
                point.setPosition(x - avant * 0.115, hauteur(ms - avant)).setAlpha(1 - i / 16);
            });
            respirer(eleves, ms, 6);
            coeurs.forEach((coeur, i) => {
                const vie = (ms / 1300 + i * 0.37) % 1;
                coeur.setPosition(eleves[i].x, SOL_Y - 34 - vie * 40);
                coeur.setAlpha(p > 0.35 ? 1 - vie : 0);
            });
        };
    },
};

/** Les élèves essaient : c'est drôle, et on voit ce qu'il reste à apprendre. @type {Plan} */
const ESSAIS = {
    duree: 5400,
    legende: t('À leur tour ! Les piliers, eux, n’ont pas bougé.'),
    creer(o) {
        o.decor('couchant');
        o.colonne(96, 250, 120);
        o.colonne(196, 210, 120);
        const sol = SOL_Y - 10;
        const maestro = o.image('maestro', 254, SOL_Y, 2.3).setOrigin(0.5, 1).setFlipX(true);
        const etoiles = [0, 1, 2].map(() => o.image('pixel', 0, 0, 2).setTint(0xffe9a8));
        // Départ, point de choc, moment du choc.
        const vols = [
            { nom: 'riffbec', de: [-20, 300], choc: [62, 160], a: 0.24 },
            { nom: 'boulonbat', de: [146, sol], choc: [162, 320], a: 0.42 },
            { nom: 'grondin', de: [-20, 400], choc: [60, 350], a: 0.58 },
            { nom: 'orguepe', de: [136, sol], choc: [160, 120], a: 0.74 },
        ].map((vol) => ({
            ...vol,
            objet: o.image(vol.nom, 0, 0, 1.5),
            eclat: o.eclat(...vol.choc),
        }));
        return (p, ms) => {
            for (const { de, choc, a, objet, eclat } of vols) {
                const aller = borner((p - a + 0.2) / 0.2);
                const chute = Math.max(0, p - a) * 4.6;
                const x = melange(de[0], choc[0], aller) - Math.min(1, chute) * 12;
                const y = melange(de[1], choc[1], aller) - (1 - aller) * 26 * Math.sin(ms / 70);
                objet.setPosition(x, Math.min(sol + 4, y + chute * chute * 260));
                objet.setRotation(chute > 0 ? Math.min(Math.PI, chute * 5) : 0);
                eclat((p - a) / 0.12);
            }
            // Il rit tellement qu'il en tombe à la renverse.
            const tombe = entre(p, 0.82, 0.9);
            maestro.setRotation(0.06 * Math.sin(ms / 100) + tombe * 1.45);
            maestro.setY(SOL_Y - tombe * 14 - 10 * Math.sin(Math.PI * borner((p - 0.9) / 0.06)));
            etoiles.forEach((etoile, i) => {
                const angle = ms / 400 + i * 2.1;
                etoile.setPosition(254 + 30 * Math.cos(angle), 352 + 10 * Math.sin(angle));
            });
        };
    },
};

/** Le même lieu qu'au début s'éteint : on voit ce que le Silence fait. @type {Plan} */
const PRESAGE = {
    duree: 7000,
    legende: t('Mais un soir, le Silence arrive. Il avale les notes, puis les couleurs.'),
    creer(o) {
        stopMusic(2.5);
        o.decor('xylofaon');
        const gris = o.decor('xylofaon', true);
        const musicien = o.image('xylofaon', 84, SOL_Y - 34, 2.6);
        const notes = Array.from({ length: 9 }, () => o.image('note', 0, 0, 1.3));
        const masse = o.image('silence', 0, 0, 1.5);
        const regard = o.image('regard', 0, 0, 1.4);
        return (p, ms) => {
            const arrive = entre(p, 0.14, 0.5);
            const x = melange(L + 190, 226, arrive);
            const y = 170 + 6 * Math.sin(ms / 420);
            masse.setPosition(x, y).setRotation(0.05 * Math.sin(ms / 600));
            regard.setPosition(x - 8, y).setScale(1.4, 1.4 * entre(p, 0.3, 0.38));
            const bord = Math.round(melange(L, 0, entre(p, 0.42, 0.8)));
            gris.setCrop(bord, 0, L - bord, H);
            const triste = entre(p, 0.6, 0.7);
            const tempo = Math.abs(Math.sin(ms / 190)) * (1 - triste);
            musicien.setY(SOL_Y - 34 - tempo * 14 + triste * 8);
            musicien.setScale(2.6, 2.6 - triste * 0.5).setTint(bord < 84 ? GRIS : 0xffffff);
            notes.forEach((note, i) => {
                // Les notes montent d'abord, puis sont aspirées par la masse.
                const vie = (ms / 1500 + i / 9) % 1;
                const monte = [84 + 14 * Math.sin(vie * 6 + i), SOL_Y - 70 - vie * 150];
                const aspire = arrive * vie;
                note.setPosition(melange(monte[0], x, aspire), melange(monte[1], y, aspire));
                note.setScale(1.3 * (1 - aspire * 0.7)).setAlpha((1 - triste) * (1 - vie * 0.6));
            });
        };
    },
};

/** Il part seul, trop sûr de lui, et ses notes ne font rien. @type {Plan} */
const DUEL = {
    duree: 7600,
    legende: t('Maestro l’affronte seul, sûr de lui. Ses notes disparaissent une à une.'),
    creer(o) {
        o.decor('couchant');
        const gris = o.decor('couchant', true);
        const eleves = o.eleves();
        const masse = o.image('silence', 0, 0, 1.6);
        const regard = o.image('regard', 0, 0, 1.4);
        const maestro = o.image('maestro', 0, SOL_Y, 2.6).setOrigin(0.5, 1);
        const baguette = o.image('baguette', 0, 0, 1.8).setOrigin(0.1, 0.5);
        const salve = Array.from({ length: 8 }, (_, i) => ({
            note: o.image('note', 0, 0, 1.5),
            a: 0.3 + i * 0.05,
        }));
        return (p, ms) => {
            const avance = entre(p, 0.02, 0.24);
            const recul = entre(p, 0.76, 0.92);
            const x = melange(40, 118, avance) - recul * 40;
            const pas = avance < 1 ? Math.abs(Math.sin(ms / 110)) * 6 : 0;
            maestro.setPosition(x, SOL_Y - pas).setScale(2.6, 2.6 - recul * 0.5);
            const joue = p > 0.26 && p < 0.72;
            baguette.setPosition(x + 22, SOL_Y - 38 + recul * 6);
            baguette.setRotation(-0.6 + (joue ? 0.5 * Math.sin(ms / 90) : 0));
            const grossit = entre(p, 0.4, 0.9);
            const y = melange(150, 190, grossit) + 6 * Math.sin(ms / 420);
            const mx = melange(L + 120, 214, entre(p, 0.06, 0.24));
            masse.setPosition(mx, y).setScale(1.6 + grossit * 1.3);
            regard.setPosition(mx - 14, y).setScale(1.4 + grossit * 0.6);
            for (const { note, a } of salve) {
                const vol = borner((p - a) / 0.14);
                note.setPosition(melange(x + 48, mx - 20, vol), melange(SOL_Y - 70, y, vol));
                note.setAlpha(vol > 0 && vol < 1 ? 1 : 0).setScale(1.5 * (1 - vol * 0.6));
            }
            gris.setAlpha(entre(p, 0.4, 0.86));
            if (p > 0.7) maestro.setTint(0x9999aa);
            eleves.forEach((eleve, i) => {
                eleve.setX(12 + i * 15 + (p > 0.4 ? Math.sin(ms / 28 + i) : 0));
                if (p > 0.6) eleve.setTint(GRIS);
            });
        };
    },
};

/** @type {Plan} */
const ENLEVEMENT = {
    duree: 5600,
    legende: t('Le Silence l’emporte dans une cage. Sa baguette tombe.'),
    creer(o) {
        o.decor('couchant', true);
        const masse = o.image('silence', L / 2, 140, 1.6);
        const regard = o.image('regard', 62, 120, 0.8);
        const cage = o.image('cage', 0, 0, 1.3);
        const maestro = o.image('maestro', 0, 0, 1.8);
        const barreaux = o.image('barreaux', 0, 0, 1.3);
        const eleves = o.eleves();
        eleves.forEach((eleve) => eleve.setTint(GRIS));
        const lueur = o.forme();
        lueur.fillStyle(0xffe9a8, 0.18).fillTriangle(144, 330, 108, SOL_Y, 180, SOL_Y);
        const baguette = o.image('baguette', 0, 0, 1.6);
        return (p, ms) => {
            const part = entre(p, 0.72, 1);
            const y = melange(330, 150, entre(p, 0, 0.45)) - 330 * part;
            const x = L / 2 + 5 * Math.sin(ms / 500);
            cage.setPosition(x, y);
            barreaux.setPosition(x, y - 5);
            maestro.setPosition(x, y + 22);
            masse.setY(140 - 330 * part);
            regard.setY(120 - 330 * part);
            const chute = borner((p - 0.4) / 0.24);
            baguette.setPosition(L / 2, melange(210, SOL_Y - 12, chute * chute));
            baguette.setRotation(chute < 1 ? chute * 14 : -0.5).setAlpha(p > 0.4 ? 1 : 0);
            lueur.setAlpha(entre(p, 0.64, 0.8));
            if (p > 0.7) respirer(eleves, ms, 2);
        };
    },
};

/** Pourquoi chacun est perdu dans son coin du pays. @type {Plan} */
const TEMPETE = {
    duree: 6000,
    legende: t('Une tempête disperse ses élèves aux quatre coins du pays. Riffbec s’accroche.'),
    creer(o) {
        o.decor('couchant', true);
        for (const pilier of o.colonne(60, 330, 150)) pilier.setTint(0xa0a878);
        const vent = o.forme();
        const emportes = Object.keys(MONDES)
            .filter((nom) => nom !== 'riffbec')
            .map((nom, i) => ({ objet: o.image(nom, 0, 0, 1.4).setTint(0xb4b4c4), i }));
        const riffbec = o.image('riffbec-haut', 0, 0, 2);
        const baguette = o.image('baguette', 214, SOL_Y - 12, 1.6).setRotation(-0.5);
        return (p, ms) => {
            vent.clear();
            const force = entre(p, 0.06, 0.16) * (1 - entre(p, 0.78, 0.92));
            for (let i = 0; i < 16; i++) {
                const x = ((ms * (0.7 + (i % 4) * 0.16) + i * 71) % (L + 120)) - 100;
                vent.fillStyle(0xffffff, 0.35 * force).fillRect(x, 24 + i * 27, 70, 2);
            }
            for (const { objet, i } of emportes) {
                const depart = 0.14 + i * 0.045;
                const vol = Math.max(0, p - depart) * 3.6;
                const [x, y] = [92 + ((i * 61) % 150), SOL_Y - 14 - (i % 3) * 20];
                // Chacun part dans sa direction, en tournoyant.
                objet.setPosition(
                    x + vol * vol * 220 + vol * 60 * Math.cos(i * 1.9),
                    y - vol * (120 + (i % 5) * 60) + (vol ? 0 : Math.sin(ms / 30 + i))
                );
                objet.setRotation(vol * 9).setScale(1.4 * Math.max(0.3, 1 - vol * 0.5));
            }
            riffbec.setPosition(96 + force * 12, 250 + force * 6 * Math.sin(ms / 40));
            riffbec.setRotation(-force * (0.9 + 0.12 * Math.sin(ms / 50)));
            baguette.setRotation(-0.5 + force * 0.15 * Math.sin(ms / 30));
        };
    },
};

/** Seul, il prend la baguette : un cercle de couleur renaît autour de lui. @type {Plan} */
const ETINCELLE = {
    duree: 7400,
    legende: t('Riffbec reste seul. Il ramasse la baguette… et un peu de couleur revient.'),
    creer(o, scene) {
        o.decor('couchant', true);
        const couleurs = o.decor('couchant');
        const trou = scene.make.graphics({ add: false });
        o.objet(trou);
        couleurs.setMask(trou.createGeometryMask());
        const halo = o.forme();
        const riffbec = o.image('riffbec-milieu', 0, 0, 2.2);
        const baguette = o.image('baguette', 0, 0, 2).setOrigin(0.1, 0.5);
        const eclat = o.eclat(186, SOL_Y - 26, OR);
        const jouer = fontaine(o, 5);
        return (p, ms) => {
            const marche = entre(p, 0.04, 0.34);
            const prise = p > 0.42;
            const joie = prise ? Math.abs(Math.sin(ms / 200)) * 12 * entre(p, 0.56, 0.66) : 0;
            const pas = marche < 1 ? Math.abs(Math.sin(ms / 130)) * 5 : 0;
            const x = melange(20, 154, marche);
            riffbec.setPosition(x, SOL_Y - 24 - pas - joie);
            if (prise) riffbec.clearTint();
            else riffbec.setTint(0x9a9aac);
            const prend = entre(p, 0.42, 0.5);
            baguette.setPosition(melange(172, x + 28, prend), melange(SOL_Y - 8, riffbec.y, prend));
            baguette.setRotation(
                melange(-0.1, -0.8, prend) + (prise ? 0.2 * Math.sin(ms / 200) : 0)
            );
            eclat((p - 0.42) / 0.14);
            const rayon = 150 * entre(p, 0.44, 0.7) + (prise ? 5 * Math.sin(ms / 260) : 0);
            trou.clear()
                .fillStyle(0xffffff)
                .fillCircle(x + 14, SOL_Y - 50, Math.max(0, rayon));
            halo.clear();
            if (rayon > 8) halo.lineStyle(3, 0xffe9a8, 0.7).strokeCircle(x + 14, SOL_Y - 50, rayon);
            jouer(x + 10, SOL_Y - 60, ms, entre(p, 0.6, 0.7));
        };
    },
};

/** Le but du jeu, sur une carte : douze lieux éteints, et la cage tout en haut. @type {Plan} */
const CARTE = {
    duree: 9600,
    legende: t('Retrouver ses amis, ranimer chaque lieu, délivrer Maestro. L’aventure commence !'),
    creer(o) {
        playMusic('jeu', { restart: true });
        o.forme().fillStyle(0x150b22).fillRect(0, 0, L, H);
        const noms = Object.keys(MONDES);
        const etapes = noms.map((_, i) => {
            const rang = Math.floor(i / 3);
            const colonne = rang % 2 ? 2 - (i % 3) : i % 3;
            return [58 + colonne * 86, 420 - rang * 74 - (i % 3) * 8];
        });
        const but = [144, 84];
        const chemin = o.forme();
        const lieux = etapes.map(([x, y], i) => {
            const fond = o.forme();
            fond.fillStyle(0x2c2138).fillCircle(x, y, 25);
            fond.lineStyle(3, 0x5a4a70).strokeCircle(x, y, 25);
            return { ami: o.image(noms[i], x, y, 1.15).setTint(0x000000), x, y };
        });
        o.image('silence', but[0], but[1], 0.62);
        o.image('cage', but[0], but[1], 0.62);
        o.image('maestro', but[0], but[1] + 10, 0.8);
        o.image('barreaux', but[0], but[1] - 2, 0.62);
        const allume = o.forme();
        const voile = o.forme();
        voile.fillStyle(0x150b22, 0.78).fillRect(0, 176, L, 130);
        const petit = o.texte(L / 2, 212, 'Décibec', 13, '#ffffff');
        const titre = o.texte(L / 2, 254, 'LEGACY', 36);
        return (p, ms) => {
            // Le tracé se dessine de lieu en lieu, jusqu'à la cage.
            const points = [...etapes, but];
            const trace = entre(p, 0.06, 0.52) * (points.length - 1);
            chemin.clear().fillStyle(0xffe9a8, 0.9);
            for (let n = 0; n < trace * 7; n++) {
                const i = Math.min(points.length - 2, Math.floor(n / 7));
                const part = (n % 7) / 7;
                chemin.fillRect(
                    melange(points[i][0], points[i + 1][0], part) - 1,
                    melange(points[i][1], points[i + 1][1], part) - 1,
                    3,
                    3
                );
            }
            lieux[0].ami.clearTint();
            lieux.forEach(({ ami, y }, i) =>
                ami.setY(y + (trace >= i ? 2 * Math.sin(ms / 220 + i) : 0))
            );
            const pouls = 26 + 3 * Math.sin(ms / 200);
            allume.clear().lineStyle(4, OR).strokeCircle(etapes[0][0], etapes[0][1], pouls);
            const vole = entre(p, 0.56, 0.7);
            voile.setAlpha(vole);
            titre.setAlpha(vole).setScale(melange(1.8, 1, vole));
            petit.setAlpha(entre(p, 0.66, 0.74));
        };
    },
};

/** @type {Plan[]} */
export const OUVERTURE = [
    PAYS,
    MAESTRO,
    ...PRESENTATIONS,
    LECON,
    ESSAIS,
    PRESAGE,
    DUEL,
    ENLEVEMENT,
    TEMPETE,
    ETINCELLE,
    CARTE,
];
