/**
 * Règles du mode aventure, sans affichage : un état, avancé par pas de 1/60 s.
 * Aucun hasard : une même suite d'appuis donne toujours la même partie.
 */
import { DEMI_H, deplacer, SOL_Y, VOLS } from './vols.js';

export const OISEAU_X = 72;
export const LARGEUR_OBSTACLE = 44;
export const HAUTEUR_RAYON = 60;
export const RAYON_ALERTE = 62;
export const RAYON_DUREE = 30;
export const PV_BOSS = 6;
const DEMI_L = 10;
const INVINCIBLE = 90;
const RAYON_NOTE = 20;
const RAYON_DISQUE = 10;
const DEPART_OBSTACLES = 430;
const NOTES_PAR_INTERVALLE = 3;
const BOSS_X = 226;

const REGLAGES = {
    easy: { vitesse: 0.88, ecart: 1.14, coeurs: 5 },
    normal: { vitesse: 1, ecart: 1, coeurs: 3 },
    hard: { vitesse: 1.14, ecart: 0.9, coeurs: 2 },
};

/** Le boss change de rythme quand ses points de vie descendent sous `sous`. */
const PHASES = [
    {
        sous: 2,
        pause: 78,
        vitesse: 3.1,
        ecart: 132,
        suite: ['rayon', 'disques', 'note', 'onde', 'rayon', 'note'],
    },
    {
        sous: 4,
        pause: 88,
        vitesse: 2.8,
        ecart: 142,
        suite: ['onde', 'rayon', 'note', 'disques', 'note'],
    },
    {
        sous: PV_BOSS,
        pause: 98,
        vitesse: 2.5,
        ecart: 152,
        suite: ['onde', 'note', 'rayon', 'note'],
    },
];
const HAUTEURS = [230, 300, 180, 320, 250, 200, 280];

const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));

/** @param {import('./niveaux.js').Niveau} niveau @param {string} [difficulte] */
export function creerPartie(niveau, difficulte = 'normal') {
    const reglage = REGLAGES[difficulte] ?? REGLAGES.normal;
    const etat = {
        niveau,
        reglage,
        temps: 0,
        distance: 0,
        /** @type {null | 'gagne' | 'perdu'} */
        fini: null,
        oiseau: { x: OISEAU_X, y: 230, vy: 0, dernierAppui: -99 },
        coeurs: reglage.coeurs,
        coeursMax: reglage.coeurs,
        invincible: 60,
        notesPrises: 0,
        obstacles: [],
        notes: [],
        boss: null,
        tirs: [],
    };
    if (niveau.type === 'boss') {
        etat.boss = { x: BOSS_X, y: 230, pv: PV_BOSS, attente: 80, etape: 0, tour: 0, sonne: 0 };
    } else {
        poserParcours(etat);
    }
    return etat;
}

function poserParcours(etat) {
    const { passages, ecart, espacement } = etat.niveau;
    etat.obstacles = passages.map((y, i) => ({
        x: DEPART_OBSTACLES + i * espacement,
        y,
        centre: y,
        ecart: ecart * etat.reglage.ecart,
        phase: i * 1.7,
    }));
    for (let i = 0; i < passages.length - 1; i++) {
        for (let n = 1; n <= NOTES_PAR_INTERVALLE; n++) {
            const part = n / (NOTES_PAR_INTERVALLE + 1);
            etat.notes.push({
                x: DEPART_OBSTACLES + LARGEUR_OBSTACLE / 2 + (i + part) * espacement,
                y: passages[i] + (passages[i + 1] - passages[i]) * part,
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
    if (etat.boss) return 1 - etat.boss.pv / PV_BOSS;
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
    if (deplacer(etat.oiseau, etat.niveau.vol, commandes, etat.temps)) blesser(etat, evenements);
    if (VOLS[etat.niveau.vol].solSur && etat.oiseau.y >= SOL_Y - DEMI_H && y < etat.oiseau.y)
        evenements.push('sol');
    if (etat.boss) avancerBoss(etat, evenements);
    else avancerParcours(etat, evenements);
    return evenements;
}

function blesser(etat, evenements) {
    if (etat.invincible > 0 || etat.fini) return;
    etat.coeurs--;
    etat.invincible = INVINCIBLE;
    evenements.push('blessure');
    if (etat.coeurs <= 0) {
        etat.fini = 'perdu';
        evenements.push('perdu');
    }
}

/** L'oiseau touche-t-il une colonne ouverte entre `y - ecart/2` et `y + ecart/2` ? */
function toucheColonne({ oiseau }, x, y, ecart, largeur) {
    if (oiseau.x + DEMI_L < x || oiseau.x - DEMI_L > x + largeur) return false;
    return oiseau.y - DEMI_H < y - ecart / 2 || oiseau.y + DEMI_H > y + ecart / 2;
}

const touchePoint = ({ oiseau }, x, y, rayon) =>
    Math.hypot(oiseau.x - x, oiseau.y - y) < rayon + DEMI_H;

function avancerParcours(etat, evenements) {
    const { niveau } = etat;
    etat.distance += niveau.vitesse * etat.reglage.vitesse;
    for (const obstacle of etat.obstacles) {
        obstacle.y =
            obstacle.centre +
            niveau.balancement * Math.sin(etat.temps * (niveau.rythme ?? 0.03) + obstacle.phase);
        const x = obstacle.x - etat.distance;
        if (toucheColonne(etat, x, obstacle.y, obstacle.ecart, LARGEUR_OBSTACLE))
            blesser(etat, evenements);
    }
    for (const note of etat.notes) {
        if (note.prise || !touchePoint(etat, note.x - etat.distance, note.y, RAYON_NOTE)) continue;
        note.prise = true;
        etat.notesPrises++;
        evenements.push('note');
    }
    if (!etat.fini && etat.distance >= longueur(etat)) {
        etat.fini = 'gagne';
        evenements.push('gagne');
    }
}

const phaseDe = (boss) => PHASES.find(({ sous }) => boss.pv <= sous);

function avancerBoss(etat, evenements) {
    const { boss } = etat;
    boss.y = 230 + 46 * Math.sin(etat.temps * 0.018);
    if (boss.sonne > 0) boss.sonne--;
    else if (--boss.attente <= 0) attaquer(etat, evenements);
    // Une note attrapée efface les autres attaques, même plus loin dans la liste.
    for (const tir of etat.tirs) if (!tir.mort) avancerTir(etat, tir, evenements);
    etat.tirs = etat.tirs.filter((tir) => !tir.mort);
}

function attaquer(etat, evenements) {
    const { boss, oiseau, reglage } = etat;
    const phase = phaseDe(boss);
    const type = phase.suite[boss.etape % phase.suite.length];
    const y = HAUTEURS[boss.tour % HAUTEURS.length];
    const vitesse = phase.vitesse * reglage.vitesse;
    boss.etape++;
    boss.tour++;
    boss.attente = phase.pause / reglage.vitesse;
    evenements.push(type);
    if (type === 'onde') {
        etat.tirs.push({ type, x: boss.x, y, ecart: phase.ecart * reglage.ecart, vitesse });
    } else if (type === 'note') {
        etat.tirs.push({ type, x: boss.x - 20, y, base: y, vitesse: 2.1, age: 0 });
    } else if (type === 'rayon') {
        etat.tirs.push({ type, x: 0, y: borner(oiseau.y, 70, SOL_Y - 50), age: 0 });
    } else {
        for (const [i, decalage] of [0, -118, 118].entries()) {
            etat.tirs.push({
                type: 'disque',
                x: boss.x + i * 34,
                y: borner(oiseau.y + decalage, 30, SOL_Y - 30),
                vitesse,
            });
        }
    }
}

function avancerTir(etat, tir, evenements) {
    if (tir.type === 'rayon') {
        tir.age++;
        if (tir.age === RAYON_ALERTE) evenements.push('tir');
        const actif = tir.age >= RAYON_ALERTE;
        if (actif && Math.abs(etat.oiseau.y - tir.y) < HAUTEUR_RAYON / 2 + DEMI_H - 3)
            blesser(etat, evenements);
        tir.mort = tir.age > RAYON_ALERTE + RAYON_DUREE;
        return;
    }
    tir.x -= tir.vitesse;
    tir.mort = tir.x < -60;
    if (tir.type === 'onde') {
        if (toucheColonne(etat, tir.x, tir.y, tir.ecart, 12)) blesser(etat, evenements);
    } else if (tir.type === 'disque') {
        if (touchePoint(etat, tir.x, tir.y, RAYON_DISQUE)) blesser(etat, evenements);
    } else {
        tir.age++;
        tir.y = tir.base + 14 * Math.sin(tir.age * 0.07);
        if (touchePoint(etat, tir.x, tir.y, RAYON_NOTE)) riposter(etat, tir, evenements);
    }
}

/** La note attrapée devient un riff : le boss encaisse et ses attaques s'effacent. */
function riposter(etat, note, evenements) {
    const { boss } = etat;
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
    }
}
