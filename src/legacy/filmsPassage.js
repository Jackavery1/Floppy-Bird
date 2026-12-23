/* eslint max-lines: off -- des plans, pas de la logique */
/**
 * Le fil rouge : après chaque boss, le héros tire le personnage suivant d'un mauvais pas, puis lui
 * confie la baguette de Maestro. Elle passe ainsi de main en main jusqu'au Silence.
 */
import { playMusic } from '../audio.js';
import { t } from '../i18n.js';
import { createBirdSpriteSheet } from '../textures/birdTextures.js';
import { borner, entre, H, L, melange, ondes } from './filmOutils.js';
import { MONDES, NIVEAUX } from './niveaux.js';
import { SOL_Y } from './vols.js';

/** @typedef {import('./filmOutils.js').Plan} Plan */

const HEROS_X = 74;
const AMI_X = 208;
const PIED = SOL_Y - 22;
const TAILLE = 1.9;
const COULEURS_FETE = [0xff4d6d, 0xffd45a, 0x5ff2ff, 0xc9f26b];

/** Ce qui retient l'ami, dessiné autour de lui. */
const ENTRAVES = {
    glace(g) {
        g.fillStyle(0xbfe3fa, 0.55).fillRect(-36, -34, 72, 68);
        g.fillStyle(0xffffff, 0.8).fillRect(-30, -28, 10, 36).fillRect(-16, -28, 4, 20);
        g.lineStyle(3, 0x7fb2d6, 1).strokeRect(-36, -34, 72, 68);
    },
    bulle(g) {
        g.fillStyle(0x9fe8ff, 0.25).fillCircle(0, 0, 40);
        g.lineStyle(3, 0xdaf6ff, 0.9).strokeCircle(0, 0, 40);
        g.fillStyle(0xffffff, 0.9).fillRect(-22, -24, 10, 6);
    },
    bocal(g) {
        g.fillStyle(0xc9f26b, 0.18).fillRect(-34, -40, 68, 76);
        g.lineStyle(3, 0xe8fff2, 0.9).strokeRect(-34, -40, 68, 76);
        g.fillStyle(0x8a5a3a, 1).fillRect(-28, -52, 56, 12);
    },
    filet(g) {
        g.lineStyle(2, 0xc9a26b, 1);
        for (let i = -3; i <= 3; i++) {
            g.lineBetween(i * 14 - 14, -36, i * 14 + 14, 36);
            g.lineBetween(i * 14 + 14, -36, i * 14 - 14, 36);
        }
    },
};

/**
 * `pose` : l'ami avant d'être aidé. `geste` : ce que fait le héros. `coup` il fonce, `cri` il
 * envoie une onde, `saut` il rebondit sur l'ami, `tremplin` c'est l'ami qui rebondit sur lui.
 */
const RENCONTRES = {
    riffbec: {
        pose: { teinte: 0x55606a, angle: Math.PI },
        geste: 'coup',
        legende: t(
            'Boulonbat est en panne. Riffbec suit la procédure : taper dessus. Il lui laisse la baguette, et les ennuis.'
        ),
    },
    boulonbat: {
        pose: { teinte: 0x5a4650, sx: 0.8, sy: 0.6 },
        geste: 'coup',
        legende: t(
            'Escarbille est en burn-out. Boulonbat la rallume. Elle reprend le travail, et la baguette.'
        ),
    },
    escarbille: {
        pose: { teinte: 0x9fc4e6 },
        entrave: 'glace',
        geste: 'coup',
        legende: t(
            'Hurlotte est gelée, comme les salaires. Escarbille règle le premier problème et lui passe la baguette.'
        ),
    },
    hurlotte: {
        pose: { teinte: 0x8a8a9a, angle: 0.5 },
        entrave: 'filet',
        geste: 'cri',
        legende: t(
            'Grondin dort sur son temps de travail. Hurlotte le réveille, ainsi que trois vallées.'
        ),
    },
    grondin: {
        pose: { y: -110, flotte: true },
        entrave: 'bulle',
        geste: 'coup',
        legende: t(
            'Orguêpe vit dans sa bulle, comme beaucoup d’artistes. Grondin la perce. Elle le prend assez bien.'
        ),
    },
    orguepe: {
        pose: { teinte: 0x9ab8a0 },
        entrave: 'bocal',
        geste: 'coup',
        legende: t(
            'Thérémite est conservé en bocal, au rayon avant-garde. Orguêpe casse le bocal. Et le rayon.'
        ),
    },
    theremite: {
        pose: { angle: 2.4, sx: 0.8, sy: 0.8, roule: true },
        geste: 'cri',
        legende: t(
            'Accordillo tourne en rond : il appelle ça une tournée. Thérémite l’arrête avant le rappel.'
        ),
    },
    accordillo: {
        pose: { y: -170 },
        perchoir: true,
        geste: 'tremplin',
        legende: t(
            'Xylofaon est arrivé au sommet, sans plan pour la suite. Accordillo amortit sa chute de carrière.'
        ),
    },
    xylofaon: {
        pose: { sx: 1.35, sy: 0.3 },
        geste: 'saut',
        legende: t(
            'Cornemouette est à plat : trop d’interviews. Xylofaon lui saute dessus. C’est médical.'
        ),
    },
    cornemouette: {
        pose: { y: -330, retourne: true },
        geste: 'cri',
        legende: t(
            'Contrebasset a touché le plafond de verre. Cornemouette souffle. Il redescend, sans parachute doré.'
        ),
    },
    contrebasset: {
        pose: { teinte: 0x77778a, angle: 0.6 },
        geste: 'coup',
        legende: t(
            'Métrognome s’est arrêté à l’heure pile. Contrebasset le relance. Il exige qu’on note le retard.'
        ),
    },
};

function poser(objet, { x, y, angle = 0, sx = 1, sy = 1 }) {
    objet
        .setPosition(x, y)
        .setRotation(angle)
        .setScale(TAILLE * sx, TAILLE * sy);
}

/** Le boss se fissure, éclate, et le Silence s'en échappe. */
function chuteDuBoss(o, boss) {
    const objet = o.image(`boss-${boss}`, 0, 0, 1.4);
    const masse = o.image('silence', 0, 0, 0.6);
    const regard = o.image('regard', 0, 0, 0.6);
    const eclats = [
        [150, 200],
        [120, 250],
        [185, 260],
    ].map(([x, y], i) => ({ jouer: o.eclat(x, y, COULEURS_FETE[i]), a: 0.09 + i * 0.03 }));
    return (p, ms) => {
        const fin = entre(p, 0.13, 0.19);
        objet.setPosition(150 + 5 * Math.sin(ms / 22), 230).setAlpha(1 - fin);
        for (const { jouer, a } of eclats) jouer((p - a) / 0.1);
        const fuite = entre(p, 0.15, 0.34);
        masse.setPosition(melange(150, 330, fuite), melange(220, -80, fuite));
        masse.setAlpha(p > 0.14 ? 1 : 0);
        regard.setPosition(masse.x, masse.y).setAlpha(p > 0.14 ? 1 : 0);
    };
}

/** Position du héros pendant son geste. */
function gesteDuHeros(geste, p, ami) {
    const a = borner((p - 0.42) / 0.18);
    const aller = Math.sin(Math.PI * a);
    if (geste === 'coup')
        return { x: melange(HEROS_X, ami.x - 26, aller), y: melange(PIED, ami.y, aller) };
    if (geste === 'saut') {
        const bond = Math.abs(Math.sin(Math.PI * 2 * a)) * 90;
        return { x: melange(HEROS_X, ami.x, aller), y: PIED - bond - 12 * aller };
    }
    if (geste === 'tremplin')
        return { x: melange(HEROS_X, AMI_X - 40, entre(p, 0.4, 0.5)), y: PIED };
    return { x: HEROS_X + 6 * Math.sin(a * 40) * (a > 0 && a < 1 ? 1 : 0), y: PIED };
}

/** @param {string} heros @param {string} ami @param {string} boss @returns {Plan} */
function passage(heros, ami, boss) {
    const { pose, entrave, perchoir, geste, legende } = RENCONTRES[heros];
    return {
        duree: 7600,
        legende,
        creer(o) {
            playMusic('menu');
            o.decor(heros);
            if (perchoir) o.image(`obstacle-${heros}`, AMI_X, PIED - 146).setOrigin(0.5, 0);
            const suivant = o.image(ami, 0, 0);
            const cage = o.forme();
            if (entrave) ENTRAVES[entrave](cage);
            const cri = o.forme();
            const acteur = o.image(heros, 0, 0);
            const boom = chuteDuBoss(o, boss);
            const baguette = o.image('baguette', 0, 0, 1.6).setOrigin(0.1, 0.5);
            const coeurs = [HEROS_X, AMI_X].map((x) => o.image('coeur', x, 0, 1.4));
            const yAvant = PIED + (pose.y ?? 0);
            const eclat = o.eclat(AMI_X, yAvant, 0xffd45a);
            const lueur = o.eclat(AMI_X + 20, PIED - 30, 0xfff6cf);
            return (p, ms) => {
                boom(p, ms);
                const libre = entre(p, 0.52, 0.6);
                const depart = entre(p, 0.88, 1);
                const flotte = pose.flotte ? 8 * Math.sin(ms / 300) : 0;
                const roule = pose.roule ? 34 * Math.sin(ms / 260) * (1 - libre) : 0;
                const saut = p > 0.58 && p < 0.88 ? Math.abs(Math.sin(ms / 190)) * 12 : 0;
                const place = {
                    x: AMI_X + roule + depart * 130,
                    y: melange(yAvant + flotte, PIED, entre(p, 0.52, 0.66)) - saut - depart * 200,
                };
                const angle = (pose.angle ?? 0) + (pose.roule ? ms / 90 : 0);
                poser(suivant, {
                    ...place,
                    angle: angle * (1 - libre),
                    sx: melange(pose.sx ?? 1, 1, libre),
                    sy: melange(pose.sy ?? 1, 1, libre),
                });
                suivant.setFlipX(p < 0.86).setFlipY(Boolean(pose.retourne) && libre < 0.5);
                if (pose.teinte && libre < 0.5) suivant.setTint(pose.teinte);
                else suivant.clearTint();
                cage.setPosition(place.x, place.y).setAlpha(1 - libre);
                eclat((p - 0.52) / 0.14);

                const h = gesteDuHeros(geste, p, { x: AMI_X, y: yAvant });
                const balance = p > 0.6 && p < 0.88 ? Math.abs(Math.sin(ms / 190 + 1)) * 12 : 0;
                poser(acteur, { x: h.x + depart * 90, y: h.y - balance - depart * 150 });
                cri.clear();
                if (geste === 'cri')
                    ondes(cri, HEROS_X + 20, PIED - 4, (p - 0.42) / 0.16, 0xffffff);

                // La baguette passe d'une main à l'autre, en tournant.
                const vol = entre(p, 0.7, 0.8);
                const [dep, arr] = [
                    [acteur.x + 22, acteur.y],
                    [suivant.x + (p < 0.86 ? -22 : 22), suivant.y],
                ];
                baguette.setPosition(
                    melange(dep[0], arr[0], vol),
                    melange(dep[1], arr[1], vol) - 90 * Math.sin(Math.PI * vol)
                );
                baguette.setRotation(-0.7 + vol * Math.PI * 4 - (vol === 1 && p < 0.86 ? 1.7 : 0));
                lueur((p - 0.8) / 0.12);
                coeurs.forEach((coeur, i) => {
                    const vie = borner((p - 0.78) / 0.12);
                    coeur.setPosition(i ? AMI_X : HEROS_X, PIED - 34 - vie * 40);
                    coeur.setAlpha(vie > 0 && vie < 1 ? 1 - vie : 0);
                });
            };
        },
    };
}

/** Les douze sont réunis : le Silence les attend. @type {Plan} */
const REUNION = {
    duree: 7600,
    legende: t(
        'Les douze sont réunis, et à l’heure : une première. Au-dessus d’eux, le Silence ouvre leur dossier.'
    ),
    creer(o) {
        playMusic('menu');
        const jour = o.decor('metrognome');
        const nuit = o.decor('silence');
        const boom = chuteDuBoss(o, 'coucou');
        const masse = o.image('silence', L / 2, 0, 1.7);
        const regard = o.image('regard', L / 2, 0, 1.5);
        const groupe = Object.keys(MONDES).map((nom, i) => ({
            objet: o.image(nom, 0, 0, 1.5),
            x: 40 + (i % 4) * 70,
            y: 336 + Math.floor(i / 4) * 52,
            i,
        }));
        const baguette = o.image('baguette', 0, 0, 2.2);
        const eclat = o.eclat(L / 2, 262, 0xffd45a);
        return (p, ms) => {
            boom(p, ms);
            const soir = entre(p, 0.56, 0.72);
            jour.setAlpha(1);
            nuit.setAlpha(soir);
            for (const { objet, x, y, i } of groupe) {
                const cote = i % 4 < 2 ? -50 : L + 50;
                const arrive = entre(p, 0.2 + i * 0.015, 0.36 + i * 0.015);
                // Tous sautent ensemble : Métrognome donne le tempo.
                const saut = p < 0.56 ? Math.abs(Math.sin(ms / 230)) * 14 : 0;
                objet.setPosition(melange(cote, x, arrive), y - saut);
            }
            const leve = entre(p, 0.42, 0.54);
            baguette.setPosition(L / 2, melange(330, 262, leve)).setAlpha(leve);
            baguette.setRotation(-0.6 + 0.3 * Math.sin(ms / 230));
            eclat((p - 0.52) / 0.12);
            const y = melange(-200, 128, entre(p, 0.58, 0.76)) + 4 * Math.sin(ms / 400);
            masse.setPosition(L / 2, y);
            const oeil = entre(p, 0.78, 0.84) * (p > 0.9 && p < 0.92 ? 0.1 : 1);
            regard.setPosition(L / 2, y).setScale(1.5, 1.5 * oeil);
        };
    },
};

/** @type {Plan} */
const LIBERATION = {
    duree: 7800,
    legende: t(
        'Le Silence est classé sans suite. Maestro félicite le héros du jour, Maestro, puis rend la baguette. Rayée.'
    ),
    creer(o) {
        playMusic('menu');
        o.decor('silence');
        const aube = o.decor('aube');
        const boss = o.image('boss-silence', L / 2, 200, 2);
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
            const fin = entre(p, 0.14, 0.24);
            boss.setPosition(L / 2 + 6 * Math.sin(ms / 20), 200).setAlpha(1 - fin);
            boss.setScale(2 + fin);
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
    legende: t('Les élèves volent enfin. Maestro prend 30 %. Au loin, quelqu’un passe sans payer.'),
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
        const parts = [0, 1, 2].map(() => o.image('piece', 0, 0, 1.2));
        const petit = o.texte(L / 2, 56, 'Décibec', 12, '#ffffff');
        const titre = o.texte(L / 2, 92, 'LEGACY', 34);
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
            // Sa part descend de chaque passage réussi.
            parts.forEach((piece, i) => {
                const vie = (ms / 1500 + i * 0.33) % 1;
                piece.setPosition(melange(160, 58, vie), melange(240, SOL_Y - 60, vie * vie));
                piece.setAlpha(p > 0.16 ? 1 : 0);
            });
            const montre = entre(p, 0.4, 0.5);
            titre.setAlpha(montre).setScale(melange(1.8, 1, montre));
            petit.setAlpha(entre(p, 0.48, 0.56));
            const passe = borner((p - 0.66) / 0.3);
            ombre
                .setPosition(melange(-30, L + 30, passe), 296 - 16 * Math.sin(passe * 14))
                .setScale(0.6);
        };
    },
};

const mondes = Object.keys(MONDES);

/** Un film par boss, rangé sous l'identifiant de l'épreuve. @type {Record<string, Plan[]>} */
export const PASSAGES = Object.fromEntries(
    mondes.map((monde, i) => {
        const id = `${monde}-boss`;
        const { boss } = NIVEAUX.find((niveau) => niveau.id === id);
        return [id, [mondes[i + 1] ? passage(monde, mondes[i + 1], boss) : REUNION]];
    })
);

export const FINALE = [LIBERATION, HERITAGE];
