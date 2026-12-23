/* eslint max-lines: off -- des dessins et des plans, pas de la logique */
/**
 * Cinématiques sans dialogue. Chaque plan place ses objets puis les anime selon le temps écoulé :
 * aucune position ne dépend du nombre d'images par seconde.
 */
import { playMusic, stopMusic } from '../audio.js';
import { GAME_CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { creerDecor } from './decors.js';
import { SOL_Y } from './vols.js';

const L = GAME_CONFIG.width;
const H = GAME_CONFIG.height;
const FONDU_MS = 260;
const ELEVES = ['hurlotte', 'riffbec', 'boulonbat', 'orguepe', 'grondin', 'escarbille'];

const borner = (v) => Math.min(1, Math.max(0, v));
/** Part accomplie entre `debut` et `fin`, adoucie. */
const entre = (p, debut, fin) => {
    const x = borner((p - debut) / (fin - debut));
    return x * x * (3 - 2 * x);
};
const melange = (a, b, x) => a + (b - a) * x;

/** @typedef {{ duree: number, legende: string, creer: (o: ReturnType<typeof outils>) => (p: number, ms: number) => void }} Plan */

/** Objets d'un plan, retirés ensemble à la fin. */
function outils(scene) {
    const objets = [];
    const garder = (objet) => {
        objets.push(objet);
        return objet;
    };
    const image = (cle, x, y, echelle = 1) =>
        garder(scene.add.image(x, y, `lg-${cle}`)).setScale(echelle);
    return {
        image,
        decor(nom, gris = false) {
            creerDecor(scene, nom);
            return image(`decor-${nom}${gris ? '-gris' : ''}`, L / 2, H / 2);
        },
        /** Les élèves, posés au sol. */
        eleves: (y = SOL_Y - 14) =>
            ELEVES.map((nom, i) => image(nom, 26 + i * 47, y, 1.5).setData('y', y)),
        colonne(x, y, ecart) {
            const haut = image('obstacle-pilier', x, y - ecart / 2)
                .setOrigin(0.5, 1)
                .setFlipY(true);
            const bas = image('obstacle-pilier', x, y + ecart / 2).setOrigin(0.5, 0);
            return [haut, bas];
        },
        forme: () => garder(scene.add.graphics()),
        texte: (x, y, contenu, taille, couleur = '#fdd835') =>
            garder(
                scene.add.text(x, y, contenu, {
                    fontFamily: '"Press Start 2P"',
                    fontSize: `${taille}px`,
                    color: couleur,
                    stroke: '#14091f',
                    strokeThickness: Math.round(taille / 3),
                    align: 'center',
                    wordWrap: { width: L - 24 },
                })
            ).setOrigin(0.5),
        eclat(x, y, couleur = 0xfff0b8) {
            const points = Array.from({ length: 10 }, () => image('pixel', x, y).setTint(couleur));
            return (part) =>
                points.forEach((point, i) => {
                    const angle = (i * Math.PI) / 5;
                    const loin = 8 + 34 * part;
                    point.setPosition(x + loin * Math.cos(angle), y + loin * Math.sin(angle));
                    point.setAlpha(part > 0 && part < 1 ? 1 - part : 0);
                });
        },
        vider: () => objets.splice(0).forEach((objet) => objet.destroy()),
    };
}

const respirer = (eleves, ms, force = 3) =>
    eleves.forEach((eleve, i) =>
        eleve.setY(eleve.getData('y') - Math.abs(Math.sin(ms / 170 + i * 1.3)) * force)
    );

/** @type {Plan} */
const DEMONSTRATION = {
    duree: 5400,
    legende: t('Un vieux héron vole entre des piliers devant ses élèves.'),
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
        const trace = Array.from({ length: 16 }, () => o.image('pixel', 0, 0).setTint(0xffe9a8));
        const maestro = o.image('maestro-vol', 0, 0, 1.5);
        return (p, ms) => {
            colonnes.forEach((paire, i) =>
                paire.forEach((c) => c.setX(110 + i * pas - defile(ms)))
            );
            const x = melange(-60, 120, entre(p, 0, 0.18)) + 260 * entre(p, 0.88, 1);
            maestro.setPosition(x, hauteur(ms) + Math.sin(ms / 90) * 2);
            maestro.setRotation((hauteur(ms + 60) - hauteur(ms - 60)) * 0.012);
            trace.forEach((point, i) => {
                const avant = (i + 2) * 95;
                point.setPosition(x - avant * 0.115, hauteur(ms - avant)).setAlpha(1 - i / 16);
            });
            respirer(eleves, ms);
        };
    },
};

/** @type {Plan} */
const VANTARDISE = {
    duree: 3800,
    legende: t('Il prend la pose. Ses élèves l’adorent.'),
    creer(o) {
        o.decor('couchant');
        const socle = o.forme();
        socle.fillStyle(0x1a1230).fillRect(44, 330, 100, H);
        socle.fillStyle(0x3a2c5c).fillRect(38, 324, 112, 9);
        socle.fillStyle(0xfff0b8, 0.2).fillTriangle(94, -60, 10, 330, 178, 330);
        const maestro = o.image('maestro', 100, 326, 4).setOrigin(0.5, 1);
        const places = [
            [186, 440],
            [232, 446],
            [262, 402],
            [214, 366],
            [250, 330],
            [186, 312],
        ];
        const eleves = places.map(([x, y], i) =>
            o.image(ELEVES[i], x, y, 1.2).setFlipX(true).setData('y', y)
        );
        const coeurs = places.map(([x, y]) => o.image('coeur', x, y));
        const etoiles = [
            [30, 190],
            [168, 170],
            [22, 270],
            [176, 250],
            [60, 150],
        ].map(([x, y]) => o.image('pixel', x, y, 1.6).setTint(0xffe9a8));
        return (p, ms) => {
            maestro.setScale(4, 4 + 0.12 * Math.sin(ms / 180));
            respirer(eleves, ms, 9);
            coeurs.forEach((coeur, i) => {
                const vie = (ms / 1300 + i * 0.37) % 1;
                coeur.setPosition(
                    places[i][0] + 5 * Math.sin(vie * 7),
                    places[i][1] - 18 - vie * 44
                );
                coeur.setAlpha(1 - vie);
            });
            etoiles.forEach((etoile, i) => etoile.setAlpha(Math.abs(Math.sin(ms / 260 + i * 1.9))));
        };
    },
};

/** @type {Plan} */
const ESSAIS = {
    duree: 4600,
    legende: t('Les élèves essaient à leur tour, et se cognent partout.'),
    creer(o) {
        o.decor('couchant');
        o.colonne(104, 250, 120);
        o.colonne(226, 210, 120);
        const sol = SOL_Y - 10;
        const hurlotte = o.image('hurlotte', 28, sol, 1.4);
        const maestro = o.image('maestro', 262, SOL_Y, 1.4).setOrigin(0.5, 1).setFlipX(true);
        // Départ, point de choc, moment du choc.
        const vols = [
            { nom: 'riffbec', de: [-20, 300], choc: [70, 160], a: 0.24 },
            { nom: 'boulonbat', de: [150, sol], choc: [192, 320], a: 0.42 },
            { nom: 'grondin', de: [-20, 400], choc: [68, 350], a: 0.58 },
            { nom: 'orguepe', de: [140, sol], choc: [190, 120], a: 0.74 },
        ].map((vol) => ({
            ...vol,
            objet: o.image(vol.nom, 0, 0, 1.4),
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
            hurlotte.setY(sol - Math.abs(Math.sin(ms / 120)) * 4);
            maestro.setRotation(0.07 * Math.sin(ms / 110));
        };
    },
};

/** @type {Plan} */
const SILENCE = {
    duree: 4600,
    legende: t('Une masse noire arrive. Les couleurs et la musique s’éteignent.'),
    creer(o) {
        stopMusic(1.6);
        o.decor('couchant');
        const gris = o.decor('couchant', true);
        const eleves = o.eleves();
        const maestro = o.image('maestro', 150, SOL_Y, 1.8).setOrigin(0.5, 1);
        const masse = o.image('silence', 0, 0, 1.4);
        const regard = o.image('regard', 0, 0, 1.3);
        return (p, ms) => {
            const avance = entre(p, 0.08, 0.8);
            const bord = Math.round(melange(L, 0, avance));
            gris.setCrop(bord, 0, L - bord, H);
            const x = melange(L + 170, 176, avance);
            masse
                .setPosition(x, 170 + 6 * Math.sin(ms / 420))
                .setRotation(0.05 * Math.sin(ms / 600));
            regard.setPosition(x - 6, 168 + 6 * Math.sin(ms / 420));
            regard.setScale(1.3, 1.3 * entre(p, 0.42, 0.52) * (p > 0.72 && p < 0.75 ? 0.1 : 1));
            eleves.forEach((eleve, i) => {
                eleve.setX(26 + i * 47 + (p > 0.35 ? Math.sin(ms / 28 + i) : 0));
                if (26 + i * 47 > bord) eleve.setTint(0x77778a);
            });
            if (bord < 150) maestro.setTint(0x9999aa);
        };
    },
};

/** @type {Plan} */
const ENLEVEMENT = {
    duree: 4600,
    legende: t('Le héron est mis en cage et emporté. Sa baguette tombe au sol.'),
    creer(o) {
        o.decor('couchant', true);
        const masse = o.image('silence', L / 2, 140, 1.6);
        const regard = o.image('regard', 62, 120, 0.8);
        const cage = o.image('cage', 0, 0, 1.3);
        const maestro = o.image('maestro', 0, 0, 1.8);
        const barreaux = o.image('barreaux', 0, 0, 1.3);
        const eleves = o.eleves();
        eleves.forEach((eleve) => eleve.setTint(0x77778a));
        const lueur = o.forme();
        lueur.fillStyle(0xffe9a8, 0.18).fillTriangle(144, 330, 108, SOL_Y, 180, SOL_Y);
        const baguette = o.image('baguette', 0, 0, 1.6);
        return (p, ms) => {
            const y = melange(330, 150, entre(p, 0, 0.45)) - 330 * entre(p, 0.72, 1);
            const x = L / 2 + 5 * Math.sin(ms / 500);
            cage.setPosition(x, y);
            barreaux.setPosition(x, y - 5);
            maestro.setPosition(x, y + 22);
            masse.setY(140 - 330 * entre(p, 0.72, 1));
            regard.setY(120 - 330 * entre(p, 0.72, 1));
            const chute = borner((p - 0.4) / 0.24);
            baguette.setPosition(L / 2, melange(210, SOL_Y - 12, chute * chute));
            baguette.setRotation(chute < 1 ? chute * 14 : -0.5).setAlpha(p > 0.4 ? 1 : 0);
            lueur.setAlpha(entre(p, 0.64, 0.8));
            if (p > 0.7) respirer(eleves, ms, 2);
        };
    },
};

/** @type {Plan} */
const DEPART = {
    duree: 5200,
    legende: t('Riffbec ramasse la baguette. Tous s’envolent pour délivrer leur maître.'),
    creer(o) {
        playMusic('jeu', { restart: true });
        o.decor('couchant', true);
        const aube = o.decor('aube');
        const groupe = [
            ['hurlotte', 58, 214],
            ['boulonbat', 88, 300],
            ['orguepe', 214, 306],
            ['grondin', 52, 366],
            ['escarbille', 232, 220],
            ['theremite', 150, 384],
            ['accordillo', 238, 392],
        ].map(([nom, x, y], i) => ({ objet: o.image(nom, x, y, 1.2), x, y, i }));
        const riffbec = o.image('riffbec-milieu', 0, 0);
        const baguette = o.image('baguette', 0, 0, 1.6).setOrigin(0.1, 0.5);
        const eclat = o.eclat(L / 2, SOL_Y - 14, 0xffd45a);
        const petit = o.texte(L / 2, 62, 'Décibec', 12, '#ffffff');
        const titre = o.texte(L / 2, 98, 'LEGACY', 34);
        return (p, ms) => {
            eclat((p - 0.1) / 0.2);
            aube.setAlpha(entre(p, 0.12, 0.34));
            const monte = entre(p, 0.14, 0.46);
            const x = melange(100, 146, entre(p, 0, 0.12));
            const y = melange(SOL_Y - 12, 250, monte) + monte * 5 * Math.sin(ms / 240);
            const taille = 1 + 1.1 * monte;
            const aile = monte > 0 ? ['haut', 'milieu', 'bas'][Math.floor(ms / 80) % 3] : 'milieu';
            riffbec.setTexture(`lg-riffbec-${aile}`).setPosition(x, y).setScale(taille);
            const prise = p > 0.1;
            baguette.setPosition(prise ? x + 13 * taille : L / 2, prise ? y : SOL_Y - 12);
            baguette.setRotation(prise ? -0.7 : -0.5);
            for (const { objet, x: x1, y: y1, i } of groupe) {
                const arrive = entre(p, 0.26 + i * 0.03, 0.5 + i * 0.03);
                objet.setPosition(x1, melange(H + 40, y1, arrive) + 5 * Math.sin(ms / 230 + i));
            }
            const montre = entre(p, 0.48, 0.58);
            titre.setAlpha(montre).setScale(melange(1.8, 1, montre));
            petit.setAlpha(entre(p, 0.56, 0.64));
        };
    },
};

/** @type {Plan} */
const DELIVRANCE = {
    duree: 5600,
    legende: t('La salle retrouve ses couleurs. Le groupe est réuni, le Silence s’enfuit.'),
    creer(o) {
        o.decor('riffbec', true);
        const salle = o.decor('riffbec');
        const masse = o.image('silence', 0, 0);
        const regard = o.image('regard', 0, 0);
        const confettis = Array.from({ length: 34 }, (_, i) =>
            o.image('pixel', 0, 0).setTint([0xff4d6d, 0xffd45a, 0x5ff2ff, 0xc9f26b][i % 4])
        );
        const groupe = ELEVES.concat('theremite', 'accordillo').map((nom, i) => ({
            objet: o.image(nom, 0, 0, nom === 'riffbec' ? 2 : 1.3),
            x: nom === 'riffbec' ? 144 : [38, 0, 246, 92, 196, 250, 40, 146][i],
            y: nom === 'riffbec' ? 330 : [330, 0, 330, 400, 400, 250, 250, 420][i],
            i,
        }));
        const texte = o.texte(L / 2, 96, t('LES MONDES S’OUVRENT'), 15);
        return (p, ms) => {
            salle.setAlpha(entre(p, 0.05, 0.3));
            const fuite = entre(p, 0.05, 0.42);
            masse
                .setPosition(melange(190, 330, fuite), melange(170, -70, fuite))
                .setScale(1 - fuite / 2);
            regard.setPosition(masse.x, masse.y).setScale(1 - fuite / 2);
            for (const { objet, x, y, i } of groupe) {
                const cote = x < L / 2 ? -40 : L + 40;
                const arrive = entre(p, 0.2 + i * 0.03, 0.42 + i * 0.03);
                const saut = Math.abs(Math.sin(ms / 200 + i)) * 14;
                objet.setPosition(melange(cote, x, arrive), y - saut);
            }
            confettis.forEach((c, i) => {
                const vie = (ms / 2600 + i * 0.137) % 1;
                c.setPosition((i * 61) % L, vie * SOL_Y).setRotation(ms / 200 + i);
                c.setAlpha(entre(p, 0.3, 0.4) * (1 - vie));
            });
            texte.setAlpha(entre(p, 0.45, 0.55));
        };
    },
};

/** @type {Record<string, Plan[]>} */
export const CINEMATIQUES = {
    ouverture: [DEMONSTRATION, VANTARDISE, ESSAIS, SILENCE, ENLEVEMENT, DEPART],
    delivrance: [DELIVRANCE],
};

/**
 * @param {any} scene @param {Plan[]} plans
 * @param {{ onPlan?: (plan: Plan) => void, onFin: () => void }} suites
 */
export function jouerCinematique(scene, plans, { onPlan, onFin }) {
    const o = outils(scene);
    const voile = scene.add.rectangle(L / 2, H / 2, L + 40, H + 40, 0x000000).setDepth(90);
    let index = -1;
    let ms = 0;
    let animer = null;

    const finir = () => {
        o.vider();
        voile.destroy();
        animer = null;
        onFin();
    };
    const suivant = () => {
        o.vider();
        index++;
        ms = 0;
        if (index >= plans.length) return finir();
        animer = plans[index].creer(o);
        animer(0, 0);
        onPlan?.(plans[index]);
    };
    suivant();
    return {
        /** Un appui passe au plan suivant. */
        suivant: () => animer && suivant(),
        passer: () => animer && finir(),
        avancer(delta) {
            if (!animer) return;
            const { duree } = plans[index];
            ms += delta;
            if (ms >= duree) return suivant();
            animer(ms / duree, ms);
            voile.setAlpha(Math.max(1 - ms / FONDU_MS, 1 - (duree - ms) / FONDU_MS, 0));
        },
    };
}
