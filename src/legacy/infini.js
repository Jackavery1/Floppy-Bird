/**
 * La partie libre : un parcours sans fin dans le monde de chaque personnage.
 *
 * Un « fantôme » vole en avance, avec la même façon de voler, et vise une hauteur tirée au sort.
 * Les ouvertures se posent là où il passe : tout ce qui apparaît est donc franchissable.
 */
import { ficheDe } from './niveaux.js';
import { DEPART_OBSTACLES, LARGEUR_OBSTACLE, OISEAU_X, vitesseDe } from './parcours.js';
import { DEMI_H, deplacer, SOL_Y } from './vols.js';

/** Avance du fantôme sur le joueur : un peu plus qu'un écran. */
const AVANCE = 620;
const DEMI_L = 10;
/** Pas entre deux décisions du fantôme. */
const DECISION = 8;
const PREVOIT = 22;
const [HAUT_CIBLE, BAS_CIBLE] = [96, SOL_Y - 96];
/** L'ouverture se resserre peu à peu, jusqu'à ce score. */
const SERRE_A = 60;
const SERRE = 0.18;
const MARGE = 34;

/** Largeur des ouvertures, selon la précision que permet chaque vol. */
const ECARTS = {
    battement: 150,
    lourd: 176,
    plane: 132,
    blizzard: 158,
    nage: 142,
    zigzag: 110,
    theremine: 118,
    rebond: 186,
    echelle: 124,
    souffle: 166,
    inverse: 178,
    metronome: 166,
};
/** Ceux qui volent assez régulièrement pour suivre un long couloir. */
const EN_COULOIR = new Set(['battement', 'plane', 'nage', 'zigzag', 'theremine']);

const CHAPITRES = {
    ouvert: {},
    vivant: { balancement: 22, rythme: 0.035 },
    presses: { pulsation: 0.26, rythme: 0.042, large: 24 },
    blocs: { blocs: true, espacement: 210 },
    double: { deux: true, espacement: 214 },
    piege: { piege: true, espacement: 230, large: 14 },
    nuit: { nuit: true, large: 12 },
    couloir: { espacement: LARGEUR_OBSTACLE, large: 44, nombre: 28 },
};
const PAR_CHAPITRE = 8;
const ENTRE_CHAPITRES = 80;

/** Hasard rejouable : la même graine donne la même partie. */
export function creerHasard(graine) {
    let s = graine | 0;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let n = Math.imul(s ^ (s >>> 15), 1 | s);
        n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
        return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
}

/** @param {any} etat partie neuve d'un niveau « infini » @param {number} graine */
export function commencerInfini(etat, graine) {
    etat.infini = {
        hasard: creerHasard(graine),
        fantome: { ...etat.oiseau, temps: 0, distance: 0, cible: 230, commande: {} },
        x: DEPART_OBSTACLES,
        rang: 0,
        chapitre: 'ouvert',
        restants: PAR_CHAPITRE,
        /** Nuits à venir : `[début, fin]` en pixels. @type {[number, number][]} */
        nuits: [],
        /** Passages où l'on se fait tirer dessus. @type {[number, number][]} */
        tirs: [],
        piege: null,
        points: 0,
        /** Derniers pas du fantôme : deux planches d'un couloir se chevauchent. @type {[number, number][]} */
        trace: [],
    };
    nourrir(etat);
}

const avancerFantome = (etat, f) => {
    f.temps++;
    f.distance += vitesseDe({ ...etat, temps: f.temps, distance: f.distance });
    deplacer(f, etat.vol, f.commande, f.temps);
};

/** Il essaie chaque geste et garde celui qui le mène le plus près de la hauteur visée. */
function decider(etat, f) {
    if (etat.vol === 'theremine') {
        f.commande = { cible: f.cible };
        return;
    }
    let meilleur = Infinity;
    let geste = {};
    for (const essai of [{}, { appui: true, tenu: true }]) {
        const copie = { ...f };
        let ecart = 0;
        for (let i = 0; i < PREVOIT; i++) {
            const tenu = essai.tenu && i < DECISION;
            const blesse = deplacer(
                copie,
                etat.vol,
                { appui: essai.appui && i === 0, tenu },
                copie.temps + i + 1
            );
            ecart += Math.abs(copie.y - f.cible) + (blesse || copie.y < 24 ? 400 : 0);
        }
        if (ecart < meilleur) {
            meilleur = ecart;
            geste = essai;
        }
    }
    f.commande = { ...geste };
}

/** Mène le fantôme jusqu'à cette place, en notant son chemin. */
function mener(etat, place, chemin) {
    const f = etat.infini.fantome;
    while (f.distance + OISEAU_X < place) {
        if (f.temps % DECISION === 0) decider(etat, f);
        else f.commande.appui = false;
        avancerFantome(etat, f);
        chemin.push([f.distance + OISEAU_X, f.y]);
        etat.infini.trace.push([f.distance + OISEAU_X, f.y]);
    }
}

function changerDeChapitre(etat) {
    const { infini, vol, niveau } = etat;
    const { hasard } = infini;
    const possibles = Object.keys(CHAPITRES).filter(
        (nom) =>
            nom !== infini.chapitre &&
            (nom !== 'couloir' || EN_COULOIR.has(vol)) &&
            (nom !== 'piege' || niveau.dessinPiege)
    );
    infini.chapitre = possibles[Math.floor(hasard() * possibles.length)];
    const { nombre = PAR_CHAPITRE, piege, nuit, espacement = 196 } = CHAPITRES[infini.chapitre];
    infini.restants = nombre;
    infini.x += ENTRE_CHAPITRES;
    const fin = infini.x + (nombre - 1) * espacement;
    if (nuit) infini.nuits.push([infini.x - 120, fin + 40]);
    if (piege) infini.tirs.push([infini.x - 200, fin - 260]);
}

function poser(etat) {
    const { infini, reglage } = etat;
    const { hasard, fantome } = infini;
    const regle = CHAPITRES[infini.chapitre];
    const { espacement = 196, large = 0, deux, blocs = false } = regle;
    const { balancement = 0, rythme = 0.03, pulsation = 0 } = regle;
    const couloir = espacement <= LARGEUR_OBSTACLE;
    if (!couloir || infini.restants % 6 === 0)
        fantome.cible = HAUT_CIBLE + hasard() * (BAS_CIBLE - HAUT_CIBLE);

    const chemin = [];
    mener(etat, infini.x - DEMI_L, chemin);
    // Des notes sur le chemin même du fantôme, entre deux obstacles.
    if (chemin.length > 12 && (!couloir || infini.restants % 3 === 0)) {
        const nombre = couloir ? 1 : 3;
        for (let n = 1; n <= nombre; n++) {
            const [x, y] = chemin[Math.floor((chemin.length * n) / (nombre + 1))];
            if (x > DEPART_OBSTACLES - 120) etat.notes.push({ x, y, prise: false });
        }
    }
    mener(etat, infini.x + LARGEUR_OBSTACLE + DEMI_L, []);
    infini.trace = infini.trace.filter(([x]) => x >= infini.x - DEMI_L - 4);
    const hauteurs = infini.trace.map(([, y]) => y);
    const [haut, bas] = [Math.min(...hauteurs), Math.max(...hauteurs)];
    const milieu = (haut + bas) / 2;
    const serre = 1 - SERRE * Math.min(1, infini.points / SERRE_A);
    const voulu = (ECARTS[etat.vol] + large) * serre * reglage.ecart + balancement;
    const ecart = Math.max(voulu, bas - haut + 2 * DEMI_H + MARGE + 2 * balancement);

    // Au ras du sol ou du plafond, l'ouverture déborde un peu : on peut encore s'y poser.
    const debord = 20 + balancement;
    let y = Math.min(SOL_Y - ecart / 2 + debord, Math.max(ecart / 2 - debord, milieu));
    let taille = ecart / (1 - pulsation);
    if (blocs) {
        // Le bloc se met du côté où il reste de la place, jamais sur le chemin.
        taille = 90 + hasard() * 40;
        const loin = taille / 2 + DEMI_H + 26;
        y = milieu > SOL_Y / 2 ? haut - loin : bas + loin;
    }
    const cote = milieu + 200 < SOL_Y - 60 ? 200 : -200;
    infini.rang++;
    const compte = !couloir || infini.rang % 4 === 0;
    if (compte) infini.points++;
    etat.obstacles.push({
        x: infini.x,
        y,
        centre: y,
        ecart: taille,
        taille,
        bloc: blocs,
        autre: deux ? cote : 0,
        aise: 0.8,
        balancement: blocs ? 0 : balancement,
        rythme,
        pulsation,
        phase: infini.rang * 1.7,
        point: compte,
    });
    infini.x += espacement;
    if (--infini.restants <= 0) changerDeChapitre(etat);
}

/** Pose la suite et oublie ce qui est passé. @param {any} etat */
export function nourrir(etat) {
    const { infini, distance, niveau } = etat;
    while (infini.x < distance + AVANCE) poser(etat);
    const derriere = distance - LARGEUR_OBSTACLE - 20;
    if (etat.obstacles[0]?.x < derriere) etat.obstacles.shift();
    if (etat.notes[0]?.x < derriere) etat.notes.shift();
    if (infini.nuits[0]?.[1] < distance) infini.nuits.shift();
    if (infini.tirs[0]?.[1] < distance) infini.tirs.shift();
    infini.piege = infini.tirs.some(([debut]) => distance > debut)
        ? { type: niveau.typePiege, tous: 150, vitesse: 3.4, dessin: niveau.dessinPiege }
        : null;
}

/** Fait-il nuit autour de l'oiseau ? @param {any} etat */
export const faitNuit = ({ infini, distance }) =>
    infini.nuits.some(([debut, fin]) => distance > debut && distance < fin);

/** Ce que le monde de chacun lance en partie libre : le même tir que son boss. */
const PIEGES = {
    riffbec: ['disques', 'larsen'],
    boulonbat: ['enclumes', 'pilon'],
    escarbille: ['bombes', 'fusion'],
    hurlotte: ['tete', 'congere'],
    grondin: ['bulles', 'abysse'],
    orguepe: ['gamme', 'cantor'],
    theremite: ['disques', 'courtjus'],
    accordillo: ['bombes', 'crotale'],
    xylofaon: ['plumes', 'grandpic'],
    cornemouette: ['boomerang', 'brume'],
    contrebasset: ['masques', 'rideau'],
    metrognome: ['boomerang', 'coucou'],
    maestro: ['disques', 'larsen'],
};
const VITESSES = { theremite: 2.9, orguepe: 2.6, contrebasset: 2.5, escarbille: 2.5, maestro: 2.6 };

/** @param {string} monde @returns {any} */
export function niveauLibre(monde) {
    const { lieu } = ficheDe(monde);
    const [typePiege, dessinPiege] = PIEGES[monde];
    return {
        id: `libre-${monde}`,
        type: 'libre',
        titre: lieu,
        monde,
        musique: 'defi',
        vitesse: VITESSES[monde] ?? 2.3,
        typePiege,
        dessinPiege,
        ...(monde === 'maestro' ? { decor: 'couchant', obstacle: 'tuyau' } : {}),
    };
}
