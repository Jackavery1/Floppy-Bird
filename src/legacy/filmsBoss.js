/* eslint max-lines: off -- des textes et des plans, pas de la logique */
/** Avant un combat : le boss débarque et on apprend ce qu'il veut ; puis l'affiche du duel. */
import { stopMusic } from '../audio.js';
import { SOUND } from '../config.js';
import { t } from '../i18n.js';
import { BOSS } from './boss.js';
import { creerPartition, creerSilence } from './filmActeurs.js';
import { borner, entre, H, intensite, L, melange, ondes } from './filmOutils.js';
import { rayons, TEINTES } from './filmsPersonnages.js';
import { MONDES, NIVEAUX } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const CENTRE = [196, 214];
const TAILLE = 1.5;

/** D'où il vient : son décalage selon `q`, de 0, absent, à 1, en place. */
const ENTREES = {
    tombe: (q) => ({ y: -430 * (1 - q * q) }),
    surgit: (q) => ({ y: 330 * (1 - q) ** 2 }),
    glisse: (q) => ({ x: 260 * (1 - q) ** 2 }),
    allume: (q, ms) => ({ alpha: q < 1 && Math.sin(ms / 28) > q * 2 - 1 ? 0 : 1 }),
    ondule: (q, ms) => ({ x: 240 * (1 - q), y: 34 * (1 - q) * Math.sin(ms / 90) }),
    vole: (q) => ({ x: 220 * (1 - q), y: -190 * Math.sin(Math.PI * q) * (1 - q) - 120 * (1 - q) }),
    deroule: (q) => ({ sy: Math.max(0.02, q), y: -96 * (1 - q) }),
    jaillit: (q) => ({ s: q < 0.6 ? 0.05 : 1 + 0.4 * Math.sin(((q - 0.6) / 0.4) * Math.PI) }),
};

/** Comment il arrive, qui il est, et ce qu'il reproche à la musique. */
const BOSS_FILMS = {
    larsen: {
        entree: 'allume',
        legende: t(
            'Larsen, un ampli poussé à fond chaque soir. Il garde la scène pour dormir, enfin.'
        ),
    },
    pilon: {
        entree: 'tombe',
        legende: t(
            'Marteau-Pilon a battu la mesure trente ans. Jamais un merci. Alors il arrête l’usine.'
        ),
    },
    fusion: {
        entree: 'surgit',
        legende: t(
            'Fusion, le cœur du volcan. On lui disait toujours « moins fort ». Il l’a mal pris.'
        ),
    },
    congere: {
        entree: 'surgit',
        legende: t(
            'Congère dormait sous la neige. Hurlotte l’a réveillée cent fois. Cent une, c’est trop.'
        ),
    },
    abysse: {
        entree: 'surgit',
        legende: t(
            'L’Abyssal aime le calme du fond. Depuis dix ans, la basse de Grondin secoue ses murs.'
        ),
    },
    cantor: {
        entree: 'tombe',
        legende: t('Cantor, le grand orgue. Orguêpe jouait sur lui et gardait tous les bravos.'),
    },
    courtjus: {
        entree: 'allume',
        legende: t(
            'Court-Jus, une bobine toujours branchée. Le Silence lui a montré l’interrupteur.'
        ),
    },
    crotale: {
        entree: 'ondule',
        legende: t(
            'Castagnettes joue très bien. Mais son public s’enfuit toujours. Il ne veut plus de public.'
        ),
    },
    grandpic: {
        entree: 'vole',
        legende: t(
            'Grand Pic cherche un arbre tranquille. Xylofaon saute sur toutes les branches.'
        ),
    },
    brume: {
        entree: 'glisse',
        legende: t(
            'Corne de Brume guidait les bateaux avant Cornemouette. On ne l’a même pas prévenue.'
        ),
    },
    rideau: {
        entree: 'deroule',
        legende: t(
            'Le Rideau attend la fin, chaque soir, sans voir le spectacle. Cette fois, c’est lui qui décide.'
        ),
    },
    coucou: {
        entree: 'jaillit',
        legende: t(
            'Coucou se lève toutes les heures depuis cent ans. Il a bloqué l’horloge pour une sieste.'
        ),
    },
};

/** @param {string} monde @param {string} boss @returns {Plan} */
const debarquement = (monde, boss) => ({
    duree: 7400,
    legende: BOSS_FILMS[boss].legende,
    sons: [
        [0.36, SOUND.GROUND],
        [0.52, SOUND.ROAR],
        ...[4, 7].map((n, i) => [0.8 + i * 0.04, [monde, n]]),
    ],
    creer(o, scene) {
        stopMusic(0.6);
        const decor = o.decor(monde);
        const gris = o.decor(monde, true);
        const ombre = o.objet(scene.add.rectangle(L / 2, H / 2, L, H, 0x05030a, 0.5));
        const objet = o.image(`boss-${boss}`, ...CENTRE, TAILLE);
        const yeux = o.image('regard', CENTRE[0], CENTRE[1] - 8, 0.9);
        const heros = o.image(monde, 0, 0);
        const baguette = o.image('baguette', 0, 0, 1.6).setOrigin(0.1, 0.5);
        const surprise = o.texte(0, 0, '!', 18);
        const nom = o.texte(L / 2, 62, BOSS[boss].nom, 15, '#ffffff');
        const cri = o.forme();
        const chocs = [140, 196, 250].map((x) => o.eclat(x, 300, 0xfff0b8));
        const { entree } = BOSS_FILMS[boss];
        const envers = monde === 'contrebasset' ? -1 : 1;
        const force = intensite();
        return (p, ms) => {
            const q = borner((p - 0.2) / 0.16);
            // Le sol tremble quand il se pose, puis quand il crie.
            const choc = q === 1 ? Math.max(0, 1 - (p - 0.36) / 0.08) : 0;
            const hurle = p > 0.52 && p < 0.7 ? 1 : 0;
            const secousse = (7 * choc + 2.5 * hurle) * force;
            const dx = secousse * Math.sin(ms / 17);
            for (const fond of [decor, gris]) fond.setPosition(L / 2 + dx, H / 2);
            gris.setAlpha(entre(p, 0.04, 0.3));
            ombre.setAlpha(0.5 * entre(p, 0, 0.16) * (1 - entre(p, 0.28, 0.4)));
            yeux.setAlpha(p < 0.2 ? entre(p, 0.06, 0.1) : 0);

            const { x = 0, y = 0, sy = 1, s = 1, alpha = 1 } = ENTREES[entree](q, ms);
            const calme = 3 * Math.sin(ms / 300);
            objet.setPosition(CENTRE[0] + x + dx, CENTRE[1] + y + calme);
            const gonfle = TAILLE * s * (1 + 0.1 * hurle);
            objet.setScale(gonfle, gonfle * sy).setAlpha(q > 0 ? alpha : 0);
            chocs.forEach((eclat) => eclat((p - 0.36) / 0.12));
            nom.setAlpha(entre(p, 0.4, 0.46)).setScale(melange(2, 1, entre(p, 0.4, 0.46)));
            cri.clear();
            if (hurle) ondes(cri, CENTRE[0] - 40, CENTRE[1], (p - 0.52) / 0.18, 0xb8b0ff, -1);

            const recul = entre(p, 0.36, 0.4) * 14 + entre(p, 0.52, 0.6) * 14;
            const avance = entre(p, 0.76, 0.84) * 44;
            const bond = Math.sin(Math.PI * borner((p - 0.35) / 0.07)) * 22;
            const hx = 66 - recul + avance;
            const hy = SOL_Y - 22 - bond;
            heros.setPosition(hx, hy).setScale(1.9, 1.9 * envers);
            surprise.setPosition(hx, hy - 36).setAlpha(p > 0.35 && p < 0.48 ? 1 : 0);
            const leve = entre(p, 0.78, 0.86);
            baguette.setPosition(hx + 22, hy).setAlpha(leve);
            baguette.setRotation(melange(0.7, -0.7, leve) + 0.1 * Math.sin(ms / 90));
        };
    },
});

const NOMS = Object.keys(MONDES);

/** Le sommet : la cage, et celui qui la garde. @type {Plan} */
const SOMMET = {
    duree: 7200,
    legende: t(
        'Les douze arrivent au sommet. Maestro est là, dans sa cage. Et quelqu’un ne dort pas.'
    ),
    sons: [
        [0.52, SOUND.WAVE],
        [0.78, SOUND.ALERT],
    ],
    creer(o) {
        stopMusic(1.5);
        o.decor('silence');
        const silence = creerSilence(o);
        const cage = o.image('cage', L / 2, 236, 0.9);
        const maestro = o.image('maestro', L / 2, 252, 1.25);
        const barreaux = o.image('barreaux', L / 2, 232, 0.9);
        const troupe = NOMS.map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.35),
            x: 28 + (i % 6) * 46,
            y: SOL_Y - 52 + Math.floor(i / 6) * 34,
            i,
        }));
        return (p, ms) => {
            for (const { objet, x, y, i } of troupe) {
                const vient = entre(p, 0.02 + i * 0.015, 0.2 + i * 0.015);
                const recule = entre(p, 0.72, 0.78) * 8;
                const saut = p > 0.3 && p < 0.52 ? Math.abs(Math.sin(ms / 150 + i)) * 10 : 0;
                objet.setPosition(melange(i % 2 ? L + 40 : -40, x, vient), y - saut + recule);
            }
            const agite = p > 0.34 && p < 0.6 ? Math.sin(ms / 50) * 0.12 : 0;
            maestro.setRotation(agite);
            for (const objet of [cage, barreaux]) objet.setX(L / 2 + 2 * Math.sin(ms / 400));
            const monte = entre(p, 0.52, 0.76);
            silence.placer(L / 2, melange(-140, 130, monte), 1.5, entre(p, 0.78, 0.84));
        };
    },
};

/** Ce qu'il veut vraiment. @type {Plan} */
const RANCUNE = {
    duree: 8200,
    legende: t(
        'Le Silence ne déteste pas la musique : elle l’a chassé. Plus on l’ignore, plus il grandit.'
    ),
    sons: [...[0, 1, 2, 3, 4, 5].map((i) => [0.14 + i * 0.045, SOUND.SCRATCH]), [0.82, SOUND.ROAR]],
    creer(o) {
        o.forme().fillStyle(0x07050d).fillRect(0, 0, L, H);
        const fond = o.forme();
        const partition = creerPartition(o, L / 2, 330, 220);
        const silence = creerSilence(o);
        return (p, ms) => {
            fond.clear();
            rayons(fond, L / 2, 190, ms, 0x2a2060, 0.5 * entre(p, 0.5, 0.7));
            partition.rayer(entre(p, 0.12, 0.4), 0.6 + 0.4 * Math.sin(ms / 160));
            // Il se revoit petit, puis la colère le gonfle.
            const grandit = entre(p, 0.46, 0.94);
            const tremble = p > 0.5 ? 3 * Math.sin(ms / 24) : 0;
            const cligne = p < 0.4 ? 0.45 : 1;
            silence.placer(L / 2 + tremble, 176, melange(0.4, 1.7, grandit), cligne);
            silence.tourner(0.05 * Math.sin(ms / 500));
        };
    },
};

/** Écran coupé en deux, chacun de son côté, comme sur une affiche. @returns {Plan} */
function affiche(monde, boss, final = false) {
    const bossNom = BOSS[boss].nom;
    const herosNom = final ? t('Les douze') : MONDES[monde].nom;
    return {
        duree: 2900,
        legende: t('{heros} contre {boss} !', { heros: herosNom, boss: bossNom }),
        sansBande: true,
        sons: [[0.24, SOUND.CLASH]],
        creer(o, scene) {
            stopMusic(0.3);
            const [claire, sombre] = TEINTES[monde];
            const haut = o.forme();
            const eclairsHaut = o.forme();
            const bas = o.forme();
            const eclairsBas = o.forme();
            const trait = o.forme();
            const coupe = (g) =>
                g.fillPoints(
                    [
                        { x: -20, y: 300 },
                        { x: L + 20, y: 204 },
                        { x: L + 20, y: H + 20 },
                        { x: -20, y: H + 20 },
                    ],
                    true
                );
            haut.fillStyle(0x1b1236).fillRect(-20, -20, L + 40, H + 40);
            coupe(bas.fillStyle(sombre));
            const pochoir = scene.make.graphics({ add: false });
            o.objet(pochoir);
            coupe(pochoir.fillStyle(0xffffff));
            eclairsBas.setMask(pochoir.createGeometryMask());
            const mechant = o.image(`boss-${boss}`, 0, 0, 1.5);
            const equipe = final
                ? NOMS.map((nom, i) => ({
                      objet: o.image(nom, 0, 0, 1.75),
                      x: 38 + (i % 4) * 58 + Math.floor(i / 4) * 14,
                      y: 336 + Math.floor(i / 4) * 46 - (i % 4) * 8,
                  }))
                : [{ objet: o.image(monde, 0, 0, 5.4), x: 96, y: 388 }];
            const nomBoss = o.texte(0, 34, bossNom, 15, '#ffffff');
            const nomHeros = o.texte(0, 482, herosNom, 17);
            const vs = o.texte(L / 2, 254, 'VS', 46, '#ffffff');
            const eclat = o.eclat(L / 2, 254, 0xffd45a);
            const flash = o.objet(scene.add.rectangle(L / 2, H / 2, L + 40, H + 40, 0xffffff));
            const force = intensite();
            return (p, ms) => {
                const entree = entre(p, 0, 0.16);
                const choc = Math.max(0, 1 - Math.abs(p - 0.28) / 0.08) * (p > 0.24 ? 1 : 0);
                const tremble = 6 * choc * force * Math.sin(ms / 14);
                eclairsHaut.clear();
                rayons(eclairsHaut, 196, 130, -ms * 2 * force, 0x4a3c9a, 0.4);
                eclairsBas.clear();
                rayons(eclairsBas, 96, 388, ms * 2 * force, claire, 0.5);
                // Une dérive lente garde l'affiche vivante.
                const derive = 14 * p;
                mechant.setPosition(melange(L + 160, 206, entree) - derive + tremble, 150);
                equipe.forEach(({ objet, x, y }, i) =>
                    objet.setPosition(
                        melange(-180, x, entree) + derive - tremble,
                        y - (final ? Math.abs(Math.sin(ms / 160 + i)) * 6 : 0)
                    )
                );
                trait
                    .clear()
                    .lineStyle(8, 0xffffff)
                    .lineBetween(-20, 300, L + 20, 204);
                nomBoss.setX(melange(L + 200, L / 2, entre(p, 0.08, 0.2)));
                nomHeros.setX(melange(-200, L / 2, entre(p, 0.08, 0.2)));
                const pose = entre(p, 0.18, 0.26);
                vs.setAlpha(pose).setScale(melange(5, 1, pose) + 0.05 * Math.sin(ms / 90));
                vs.setRotation(-0.1);
                eclat((p - 0.25) / 0.2);
                flash.setAlpha(
                    0.8 * force * Math.max(0, 1 - (p - 0.25) / 0.08) * (p > 0.25 ? 1 : 0)
                );
            };
        },
    };
}

const combats = NIVEAUX.filter(({ type }) => type === 'boss');

/** Vu une fois, avant le premier combat. @type {Record<string, Plan[]>} */
export const DEBARQUEMENTS = Object.fromEntries(
    combats.map(({ id, monde, boss, relais }) => [
        `defi-${id}`,
        relais ? [SOMMET, RANCUNE] : [debarquement(monde, boss)],
    ])
);

/** L'affiche, avant chaque combat. @type {Record<string, Plan[]>} */
export const AFFICHES = Object.fromEntries(
    combats.map(({ id, monde, boss, relais }) => [`duel-${id}`, [affiche(monde, boss, relais)]])
);
