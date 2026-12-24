/* eslint max-lines: off -- des textes et des plans, pas de la logique */
/**
 * En entrant dans un monde pour la première fois : qui est ce personnage, puis pourquoi il est là.
 */
import { playMusic } from '../audio.js';
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { fontaine, jouerNumero } from './filmActeurs.js';
import { borner, entre, H, L, melange } from './filmOutils.js';
import { MONDES } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

/** Couleurs de chacun, sur sa carte et dans les duels : [claire, sombre]. */
export const TEINTES = {
    riffbec: [0x7a4fc0, 0x3a2470],
    boulonbat: [0x3f8a92, 0x1c4450],
    escarbille: [0xe0682c, 0x7a2616],
    hurlotte: [0x5f8fd0, 0x26406e],
    grondin: [0x2f9ab0, 0x123f5a],
    orguepe: [0xc79a2c, 0x5c3a10],
    theremite: [0x6fa03a, 0x2c4a1c],
    accordillo: [0xd0803c, 0x6a3018],
    xylofaon: [0x4fa06a, 0x1f4a34],
    cornemouette: [0x6d93a8, 0x2c4656],
    contrebasset: [0xa83a50, 0x4a1426],
    metrognome: [0x9a6cc4, 0x44285e],
};

/** [qui il est, pourquoi il est là] */
const HISTOIRES = {
    riffbec: [
        t('Riffbec fonce d’abord. Il réfléchit après, quand il a le temps.'),
        t('Il a donné son premier concert ici. Plus un son : il commence par rallumer la scène.'),
    ],
    boulonbat: [
        t('Boulonbat tape sur tout. Si ça ne bouge pas, il tape une deuxième fois.'),
        t('L’usine l’a vu naître. La tempête l’y a ramené, et les machines ne répondent plus.'),
    ],
    escarbille: [
        t('Escarbille est timide. Elle parle peu : ses flammes s’en chargent.'),
        t('Son volcan chauffait tout le pays. Il refroidit, et elle seule ose y entrer.'),
    ],
    hurlotte: [
        t('Hurlotte ne sait pas murmurer. Elle a essayé une fois. Il y a eu des dégâts.'),
        t('Elle répétait en forêt pour ne gêner personne. Le gel a figé sa voix dans les arbres.'),
    ],
    grondin: [
        t('Grondin est très calme. Souvent, il dort, et personne n’ose vérifier.'),
        t('Il aimait l’épave pour sa paix. Mais ce silence-là ne berce plus : il étouffe.'),
    ],
    orguepe: [
        t('Orguêpe salue avant de jouer, pendant, et longtemps après.'),
        t('La cathédrale portait sa musique jusqu’aux nuages. On lui a volé son écho.'),
    ],
    theremite: [
        t('Thérémite joue sans rien toucher. Il a bien trop peur de casser.'),
        t('Son labo inventait des sons neufs. Tout s’est éteint. Il va falloir toucher un bouton.'),
    ],
    accordillo: [
        t('Accordillo se met en boule au moindre bruit. Puis il rebondit. Toujours.'),
        t('Au désert, personne ne le voyait rater. Aujourd’hui, ses amis le regardent. Il y va.'),
    ],
    xylofaon: [
        t('Xylofaon grimpe de lame en lame. Il a le vertige, mais garde-le pour toi.'),
        t('Sa clairière chantait à chaque pas. C’est la première que le Silence a avalée.'),
    ],
    cornemouette: [
        t('Cornemouette a du souffle pour douze, et de la voix pour trente.'),
        t('Du haut de la falaise, elle guidait les bateaux. Sans elle, ils tournent en rond.'),
    ],
    contrebasset: [
        t('Contrebasset vit au plafond. D’après lui, c’est toi qui es à l’envers.'),
        t('L’opéra a fermé un soir de première. Il en connaît les coulisses, surtout par le haut.'),
    ],
    metrognome: [
        t('Métrognome n’est jamais en retard. Il a déjà fini de lire cette phrase.'),
        t('Son horloge donnait l’heure au pays. Sans elle, impossible de jouer ensemble.'),
    ],
};

/** Des rayons qui tournent derrière quelqu'un, comme sur une affiche. */
export function rayons(g, x, y, ms, couleur, alpha = 0.35) {
    g.fillStyle(couleur, alpha);
    for (let i = 0; i < 10; i++) {
        const angle = ms / 2600 + (i * Math.PI) / 5;
        const bord = (a) => [x + 700 * Math.cos(a), y + 700 * Math.sin(a)];
        g.fillTriangle(x, y, ...bord(angle), ...bord(angle + 0.3));
    }
}

/** Son affiche : son nom, son instrument, et ce qu'il sait faire de mieux. @returns {Plan} */
const portrait = (nom) => ({
    duree: 5600,
    legende: HISTOIRES[nom][0],
    sons: [0, 2, 4, 5, 4, 7].map((n, i) => [0.16 + i * 0.045, [nom, n]]),
    creer(o) {
        playMusic('menu');
        const [claire, sombre] = TEINTES[nom];
        o.forme().fillStyle(sombre).fillRect(0, 0, L, H);
        const fond = o.forme();
        const sol = o.forme();
        sol.fillStyle(0x14091f, 0.45).fillEllipse(L / 2, 338, 190, 26);
        const acteur = o.image(nom, 0, 0);
        const eclat = o.eclat(L / 2, 270, 0xffd45a);
        const titre = o.texte(L / 2, 88, MONDES[nom].nom, 18);
        const role = o.texte(L / 2, 122, MONDES[nom].role, 10, '#ffffff');
        const jouer = fontaine(o, 5);
        return (p, ms) => {
            fond.clear();
            rayons(fond, L / 2, 270, ms, claire);
            const entree = entre(p, 0.02, 0.1);
            jouerNumero(acteur, nom, ms, L / 2, melange(-120, 270, entree), 5);
            eclat((p - 0.1) / 0.12);
            titre.setX(melange(-160, L / 2, entre(p, 0.1, 0.18)));
            role.setX(melange(L + 160, L / 2, entre(p, 0.14, 0.22)));
            jouer(L / 2, 230, ms, entre(p, 0.3, 0.4), 1.5);
        };
    },
});

/** Son lieu, éteint. Quelque chose le regarde ; il avance quand même. @returns {Plan} */
const retourAuPays = (nom) => ({
    duree: 6600,
    legende: HISTOIRES[nom][1],
    sons: [[0.42, SOUND.WAVE], ...[0, 4, 7].map((n, i) => [0.66 + i * 0.04, [nom, n]])],
    creer(o, scene) {
        o.decor(nom, true);
        const couleurs = o.decor(nom);
        const trou = scene.make.graphics({ add: false });
        o.objet(trou);
        couleurs.setMask(trou.createGeometryMask());
        const yeux = o.image('regard', 214, 150, 1).setTint(0xb8b0ff);
        const acteur = o.image(nom, 0, 0);
        const baguette = o.image('baguette', 0, 0, 1.8).setOrigin(0.1, 0.5);
        const surprise = o.texte(0, 0, '!', 18);
        const lieu = o.texte(L / 2, 66, MONDES[nom].lieu, 11, '#ffffff');
        const envers = nom === 'contrebasset' ? -1 : 1;
        return (p, ms) => {
            const marche = entre(p, 0, 0.3);
            const depart = entre(p, 0.86, 1);
            const x = melange(-30, 92, marche) + depart * 240;
            const pas = marche < 1 ? Math.abs(Math.sin(ms / 120)) * 7 : 0;
            const recul = Math.sin(Math.PI * borner((p - 0.46) / 0.08));
            const y = SOL_Y - 24 - pas - recul * 16 - depart * 210;
            acteur.setPosition(x - recul * 12, y).setScale(2.1, 2.1 * envers);
            // Des yeux s'ouvrent dans le ciel, puis se referment : le boss attend.
            const ouvre = entre(p, 0.4, 0.46) - entre(p, 0.6, 0.66);
            yeux.setScale(1, Math.max(0.001, ouvre)).setAlpha(ouvre > 0.02 ? 0.9 : 0);
            surprise.setPosition(x, y - 40).setAlpha(p > 0.44 && p < 0.58 ? 1 : 0);
            const leve = entre(p, 0.64, 0.72);
            baguette.setPosition(x + 24, y).setAlpha(leve);
            baguette.setRotation(melange(0.6, -0.8, leve) + 0.15 * leve * Math.sin(ms / 160));
            trou.clear()
                .fillStyle(0xffffff)
                .fillCircle(x + 14, y, 130 * leve + 260 * depart);
            lieu.setAlpha(entre(p, 0.06, 0.14) * (1 - entre(p, 0.36, 0.42)));
        };
    },
});

/** Un film par monde. @type {Record<string, Plan[]>} */
export const ARRIVEES = Object.fromEntries(
    Object.keys(MONDES).map((nom) => [`arrivee-${nom}`, [portrait(nom), retourAuPays(nom)]])
);
