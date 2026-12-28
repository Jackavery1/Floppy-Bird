/**
 * Règles du mode aventure, sans affichage : un état, avancé par pas de 1/60 s.
 * Aucun hasard : une même suite d'appuis donne toujours la même partie.
 */
import {
    ALERTE,
    AVANCER,
    borner,
    BOSS_X,
    RAYON_NOTE,
    toucheBloc,
    toucheColonne,
    touchePoint,
} from './attaques.js';
import { CREER } from './lancers.js';
import { ACCELERATION, BOSS } from './boss.js';
import { ficheDe, MONDES } from './niveaux.js';
import { commencerInfini, nourrir } from './infini.js';
import {
    animerObstacle,
    courantA,
    LARGEUR_OBSTACLE,
    OISEAU_X,
    poserParcours,
    vitesseDe,
} from './parcours.js';
import { DEMI_H, deplacer, SOL_Y, VOLS } from './vols.js';

export { LARGEUR_OBSTACLE, OISEAU_X, vitesseDe };

const INVINCIBLE = 90;
/** Attraper dix notes rend un cœur perdu. */
export const NOTES_PAR_COEUR = 10;
/** Pas de piège avant ce temps : on découvre d'abord le vol. */
const DEPART_PIEGES = 200;

/** Score auquel le monde a retrouvé toutes ses couleurs. */
const COULEURS_A = 25;

const REGLAGES = {
    easy: { vitesse: 0.88, ecart: 1.14, coeurs: 5 },
    normal: { vitesse: 1, ecart: 1, coeurs: 3 },
    hard: { vitesse: 1.12, ecart: 0.93, coeurs: 2 },
};
/** Annoncées par une bande rouge avant de frapper. */
const AVEC_ALERTE = new Set(['rayon', 'etau', 'charge', 'presse', 'projecteur']);
/** Poussée du vent d'un boss, en pixels par pas. */
const SOUFFLE_FORCE = 1.1;
/** Le dernier combat est deux fois plus long : autant de cœurs en plus. */
const COEURS_RELAIS = 3;
const COEURS_LIBRES = 3;
const RELAIS = Object.keys(MONDES);

/** @param {import('./niveaux.js').Niveau} niveau @param {string} [difficulte] */
export function creerPartie(niveau, difficulte = 'normal') {
    const reglage = REGLAGES[difficulte] ?? REGLAGES.normal;
    const etat = {
        niveau,
        difficulte,
        reglage,
        /** Personnage en vol. Il change en cours de combat contre le Silence. */
        monde: niveau.monde,
        vol: ficheDe(niveau.monde).vol,
        temps: 0,
        distance: 0,
        /** @type {null | 'gagne' | 'perdu'} */
        fini: null,
        oiseau: { x: OISEAU_X, y: 230, vy: 0, dernierAppui: -99 },
        coeurs: reglage.coeurs + (niveau.relais ? COEURS_RELAIS : 0),
        coeursMax: reglage.coeurs + (niveau.relais ? COEURS_RELAIS : 0),
        /** Un seul suffit à perdre l'étoile « sans un choc ». */
        chocs: 0,
        invincible: 60,
        notesPrises: 0,
        obstacles: [],
        notes: [],
        boss: null,
        tirs: [],
        /** Fin du parcours, en pixels. Sans fin, elle recule toujours. */
        fin: 0,
        /** Obstacles franchis : le score du mode sans fin. */
        score: 0,
        /** Pas de noir ou de vent qui restent, lancés par un boss. */
        noir: 0,
        souffle: 0,
        /** Étape du premier vol, voir `tutoriel.js`. @type {null | { etape: number, appuis: number, attente: number, part: number }} */
        lecon: null,
    };
    if (niveau.type === 'boss') {
        const { pv } = BOSS[niveau.boss];
        etat.boss = {
            id: niveau.boss,
            x: BOSS_X,
            y: 230,
            pv,
            attente: 80,
            etape: 0,
            tour: 0,
            sonne: 0,
        };
    } else if (niveau.type === 'parcours') poserParcours(etat);
    return etat;
}

/**
 * Partie libre : un choc et c'est fini, sauf si des notes ont rendu un cœur d'avance.
 * @param {any} niveau voir `niveauLibre` @param {string} difficulte @param {number} graine
 * @param {boolean} [hardcore] plus vite, plus serré, et sans cœur d'avance
 */
export function creerPartieLibre(niveau, difficulte, graine, hardcore = false) {
    const etat = creerPartie(niveau, difficulte);
    const { vitesse, ecart } = etat.reglage;
    if (hardcore) etat.reglage = { ...etat.reglage, vitesse: vitesse * 1.1, ecart: ecart * 0.9 };
    etat.coeurs = 1;
    etat.coeursMax = hardcore ? 1 : COEURS_LIBRES;
    commencerInfini(etat, graine);
    return etat;
}

/** Longueur à parcourir, en pixels. */
export const longueur = (etat) => etat.fin;

/** Part du niveau accomplie, de 0 à 1 : la couleur revient avec elle. */
export function avancement(etat) {
    if (etat.lecon) return etat.lecon.part;
    if (etat.boss) return 1 - etat.boss.pv / BOSS[etat.boss.id].pv;
    if (etat.infini) return borner(etat.score / COULEURS_A, 0, 1);
    return borner(etat.distance / longueur(etat), 0, 1);
}

/**
 * Avance d'un pas.
 * @param {ReturnType<typeof creerPartie>} etat
 * @param {import('./vols.js').Commandes} [commandes]
 * @returns {string[]} ce qui vient de se passer, pour les sons et les effets
 */
export function avancer(etat, commandes = {}) {
    if (etat.fini) return [];
    const evenements = [];
    etat.temps++;
    if (etat.invincible > 0) etat.invincible--;
    if (commandes.appui) {
        etat.oiseau.dernierAppui = etat.temps;
        evenements.push('appui');
    }
    const y = etat.oiseau.y;
    if (deplacer(etat.oiseau, etat.vol, commandes, etat.temps)) blesser(etat, evenements);
    if (VOLS[etat.vol].solSur && etat.oiseau.y >= SOL_Y - DEMI_H && y < etat.oiseau.y)
        evenements.push('sol');
    if (etat.boss) avancerBoss(etat, evenements);
    else avancerParcours(etat, evenements);
    avancerTirs(etat, evenements);
    return evenements;
}

function blesser(etat, evenements) {
    if (etat.invincible > 0 || etat.fini) return;
    etat.coeurs--;
    etat.chocs++;
    etat.invincible = INVINCIBLE;
    evenements.push('blessure');
    if (etat.coeurs <= 0) {
        etat.fini = 'perdu';
        evenements.push('perdu');
    }
}

function toucheObstacle(etat, { y, ecart, autre, aise, bloc }, x) {
    if (bloc) return toucheBloc(etat, x, y, ecart, LARGEUR_OBSTACLE);
    if (!toucheColonne(etat, x, y, ecart, LARGEUR_OBSTACLE)) return false;
    return !autre || toucheColonne(etat, x, y + autre, ecart * aise, LARGEUR_OBSTACLE);
}

/** Un courant déplace l'oiseau, quelle que soit sa façon de voler. */
function pousser({ oiseau }, force) {
    if (force) oiseau.y = borner(oiseau.y + force, DEMI_H, SOL_Y - DEMI_H - 1);
}

function avancerParcours(etat, evenements) {
    const { niveau, temps } = etat;
    etat.distance += vitesseDe(etat);
    if (etat.infini) nourrir(etat);
    pousser(etat, courantA(niveau, etat.distance + OISEAU_X));
    for (const obstacle of etat.obstacles) {
        animerObstacle(obstacle, temps);
        const x = obstacle.x - etat.distance;
        if (toucheObstacle(etat, obstacle, x)) blesser(etat, evenements);
        if (obstacle.point && !obstacle.passe && x + LARGEUR_OBSTACLE < OISEAU_X) {
            obstacle.passe = true;
            etat.score++;
            evenements.push('point');
        }
    }
    const { piege } = etat.infini ?? niveau;
    if (piege && temps > DEPART_PIEGES && temps % piege.tous === 0) {
        const tour = temps / piege.tous;
        const vitesse = piege.vitesse * etat.reglage.vitesse;
        etat.tirs.push(...CREER[piege.type](etat, { x: 310, tour, vitesse, ecart: 170 }));
        evenements.push(piege.type);
    }
    for (const note of etat.notes) {
        if (note.prise || !touchePoint(etat, note.x - etat.distance, note.y, RAYON_NOTE)) continue;
        note.prise = true;
        etat.notesPrises++;
        evenements.push('note');
        if (etat.notesPrises % NOTES_PAR_COEUR === 0 && etat.coeurs < etat.coeursMax) {
            etat.coeurs++;
            evenements.push('soin');
        }
    }
    if (etat.lecon) return;
    if (!etat.fini && !etat.infini && etat.distance >= etat.fin) {
        etat.fini = 'gagne';
        evenements.push('gagne');
    }
}

function avancerBoss(etat, evenements) {
    const { boss } = etat;
    if (etat.noir > 0) etat.noir--;
    if (etat.souffle) {
        pousser(etat, Math.sign(etat.souffle) * SOUFFLE_FORCE);
        etat.souffle -= Math.sign(etat.souffle);
    }
    const [amplitude, rythme] = BOSS[boss.id].vague;
    if (!etat.tirs.some(({ type }) => type === 'charge')) {
        const y = 230 + amplitude * Math.sin(etat.temps * rythme);
        boss.y += borner(y - boss.y, -3, 3);
        boss.x += (BOSS_X - boss.x) * 0.2;
    }
    if (boss.sonne > 0) boss.sonne--;
    else if (--boss.attente <= 0) attaquer(etat, evenements);
}

function attaquer(etat, evenements) {
    const { boss, reglage } = etat;
    const fiche = BOSS[boss.id];
    const phase = Math.min(2, Math.floor((1 - boss.pv / fiche.pv) * 3));
    const suite = fiche.phases[phase];
    const type = suite[boss.etape % suite.length];
    const elan = (1 + phase * ACCELERATION) * reglage.vitesse;
    const depart = {
        x: BOSS_X,
        tour: boss.tour,
        vitesse: fiche.vitesse * elan,
        ecart: fiche.ecart * reglage.ecart,
    };
    boss.etape++;
    // Une note ne fait pas avancer le motif : l'attaque suivante change bien de côté.
    if (type !== 'note') boss.tour++;
    boss.attente = fiche.pause / elan;
    etat.tirs.push(...CREER[type](etat, depart));
    evenements.push(type);
}

function avancerTirs(etat, evenements) {
    for (const tir of etat.tirs) {
        // Une note attrapée efface les autres attaques, même plus loin dans la liste.
        if (tir.mort) continue;
        const touche = AVANCER[tir.type](etat, tir);
        if (tir.age === ALERTE && AVEC_ALERTE.has(tir.type)) evenements.push('tir');
        if (touche) blesser(etat, evenements);
        if (tir.type === 'note' && touchePoint(etat, tir.x, tir.y, RAYON_NOTE))
            riposter(etat, tir, evenements);
    }
    etat.tirs = etat.tirs.filter((tir) => !tir.mort);
}

/** La note attrapée devient un riff : le boss encaisse et ses attaques s'effacent. */
function riposter(etat, note, evenements) {
    const { boss, niveau, oiseau } = etat;
    note.mort = true;
    boss.pv--;
    boss.sonne = 46;
    boss.attente = 40;
    etat.notesPrises++;
    for (const tir of etat.tirs) tir.mort = true;
    etat.noir = 0;
    etat.souffle = 0;
    evenements.push('riff');
    if (boss.pv <= 0) {
        etat.fini = 'gagne';
        evenements.push('gagne');
    } else if (niveau.relais) {
        etat.monde = RELAIS[(RELAIS.indexOf(etat.monde) + 1) % RELAIS.length];
        etat.vol = MONDES[etat.monde].vol;
        // Le suivant prend le relais au même endroit, un instant protégé.
        etat.oiseau = { x: oiseau.x, y: oiseau.y, vy: 0, dernierAppui: -99 };
        etat.invincible = Math.max(etat.invincible, INVINCIBLE);
        boss.attente = 75;
        evenements.push('relais');
    }
}
