/**
 * Règles du mode aventure, sans affichage : un état, avancé par pas de 1/60 s.
 * Aucun hasard : une même suite d'appuis donne toujours la même partie.
 */
import {
    ALERTE,
    AVANCER,
    BOSS_X,
    CREER,
    RAYON_NOTE,
    toucheBloc,
    toucheColonne,
    touchePoint,
} from './attaques.js';
import { ACCELERATION, BOSS } from './boss.js';
import { ficheDe, MONDES } from './niveaux.js';
import { DEMI_H, deplacer, SOL_Y, VOLS } from './vols.js';

export const OISEAU_X = 72;
export const LARGEUR_OBSTACLE = 44;
const INVINCIBLE = 90;
/** Attraper dix notes rend un cœur perdu. */
export const NOTES_PAR_COEUR = 10;
const DEPART_OBSTACLES = 430;
/** Écart entre un bloc et les notes qui le contournent. */
const NOTE_PRES_BLOC = 40;
/** Pas de piège avant ce temps : on découvre d'abord le vol. */
const DEPART_PIEGES = 200;

const REGLAGES = {
    easy: { vitesse: 0.88, ecart: 1.14, coeurs: 5 },
    normal: { vitesse: 1, ecart: 1, coeurs: 3 },
    hard: { vitesse: 1.12, ecart: 0.93, coeurs: 2 },
};
/** Annoncées par une bande rouge avant de frapper. */
const AVEC_ALERTE = new Set(['rayon', 'etau', 'charge']);
const RELAIS = Object.keys(MONDES);

const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));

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
        coeurs: reglage.coeurs + (niveau.relais ? 2 : 0),
        coeursMax: reglage.coeurs + (niveau.relais ? 2 : 0),
        /** Un seul suffit à perdre l'étoile « sans un choc ». */
        chocs: 0,
        invincible: 60,
        notesPrises: 0,
        obstacles: [],
        notes: [],
        boss: null,
        tirs: [],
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
    } else {
        poserParcours(etat);
    }
    return etat;
}

function poserParcours(etat) {
    const { passages, ecart, espacement, blocs = false, notesTous = 1, notesPar = 3 } = etat.niveau;
    // Un bloc est plus petit quand le jeu est plus facile ; une ouverture, plus grande.
    const taille = blocs ? ecart / etat.reglage.ecart : ecart * etat.reglage.ecart;
    etat.obstacles = passages.map((y, i) => ({
        x: DEPART_OBSTACLES + i * espacement,
        y,
        centre: y,
        ecart: taille,
        taille,
        phase: i * 1.7,
    }));
    // Les notes suivent le chemin libre : les ouvertures, ou le côté le plus large d'un bloc.
    const chemin = passages.map((y) => {
        if (!blocs) return y;
        const dessus = y - ecart / 2;
        const dessous = y + ecart / 2;
        return dessus > SOL_Y - dessous ? dessus - NOTE_PRES_BLOC : dessous + NOTE_PRES_BLOC;
    });
    for (let i = 0; i < passages.length - 1; i += notesTous) {
        for (let n = 1; n <= notesPar; n++) {
            const part = n / (notesPar + 1);
            const y = chemin[i] + (chemin[i + 1] - chemin[i]) * part;
            etat.notes.push({
                x: DEPART_OBSTACLES + LARGEUR_OBSTACLE / 2 + (i + part) * espacement,
                y,
                prise: false,
            });
        }
    }
}

/** Longueur à parcourir : le dernier obstacle franchi, plus un temps pour souffler. */
export function longueur(etat) {
    const dernier = etat.obstacles.at(-1);
    return dernier ? dernier.x + 120 : 0;
}

/** Part du niveau accomplie, de 0 à 1 : la couleur revient avec elle. */
export function avancement(etat) {
    if (etat.lecon) return etat.lecon.part;
    if (etat.boss) return 1 - etat.boss.pv / BOSS[etat.boss.id].pv;
    return borner(etat.distance / longueur(etat), 0, 1);
}

/** Vitesse de défilement à cet instant. */
export function vitesseDe({ niveau, reglage, temps }) {
    const { vitesse = 2.4, elan = 0 } = niveau;
    return vitesse * reglage.vitesse * (1 + elan * Math.sin(temps * 0.017));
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

function avancerParcours(etat, evenements) {
    const { niveau, temps } = etat;
    const { balancement = 0, rythme = 0.03, pulsation = 0, blocs, piege } = niveau;
    etat.distance += vitesseDe(etat);
    const touche = blocs ? toucheBloc : toucheColonne;
    for (const obstacle of etat.obstacles) {
        const angle = temps * rythme + obstacle.phase;
        obstacle.y = obstacle.centre + balancement * Math.sin(angle);
        obstacle.ecart = obstacle.taille * (1 - pulsation * (0.5 + 0.5 * Math.sin(angle * 1.3)));
        const x = obstacle.x - etat.distance;
        if (touche(etat, x, obstacle.y, obstacle.ecart, LARGEUR_OBSTACLE))
            blesser(etat, evenements);
    }
    if (piege && temps > DEPART_PIEGES && temps % piege.tous === 0) {
        const tour = temps / piege.tous;
        const vitesse = piege.vitesse * etat.reglage.vitesse;
        etat.tirs.push(...CREER[piege.type](etat, { x: 310, tour, vitesse, ecart: 170 }));
        evenements.push('disques');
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
    if (!etat.fini && etat.distance >= longueur(etat)) {
        etat.fini = 'gagne';
        evenements.push('gagne');
    }
}

function avancerBoss(etat, evenements) {
    const { boss } = etat;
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
