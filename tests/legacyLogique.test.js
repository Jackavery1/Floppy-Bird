import { describe, expect, it } from 'vitest';
import { avancer, avancement, creerPartie } from '../src/legacy/logique.js';
import { estOuvert, MONDES, NIVEAUX } from '../src/legacy/niveaux.js';
import { SOL_Y, VOLS } from '../src/legacy/vols.js';

/** Une décision tous les huit pas (0,13 s) : pas plus vite qu'un humain. */
const DECISION = 8;
const DUREE_MAX = 60 * 200;
/** Parties suivies en parallèle ; le relais demande de prévoir plus loin. */
const FAISCEAU = 90;
const FAISCEAU_RELAIS = 400;

const copier = (etat) => ({
    ...etat,
    oiseau: { ...etat.oiseau },
    boss: etat.boss && { ...etat.boss },
    tirs: etat.tirs.map((tir) => ({ ...tir })),
});

/** Deux parties qui se ressemblent assez pour n'en garder qu'une. */
function empreinte({ oiseau: o, boss, notesPrises }) {
    const reste = [o.sens, o.replonge, o.rang, o.glisse >> 3, o.air >> 3];
    return [Math.round(o.y / 6), Math.round(o.vy), ...reste, boss?.pv, notesPrises].join();
}

/**
 * Cherche une partie gagnée sans une seule blessure, en essayant toutes les commandes.
 * @returns le nombre de pas qu'elle a pris, ou `null` s'il n'en existe pas
 */
function gagnerSansChoc(niveau, difficulte) {
    const depart = creerPartie(niveau, difficulte);
    // Les notes d'un parcours sont un bonus : les ignorer réduit la recherche.
    depart.notes = [];
    depart.invincible = 0;
    const largeur = niveau.relais ? FAISCEAU_RELAIS : FAISCEAU;
    let parties = [depart];
    while (parties.length && parties[0].temps < DUREE_MAX) {
        const suivantes = new Map();
        for (const partie of parties) {
            const choix =
                partie.vol === 'theremine'
                    ? [70, 150, 230, 310, 390].map((cible) => ({ cible }))
                    : [{}, { appui: true, tenu: true }];
            for (const commandes of choix) {
                const essai = copier(partie);
                let blesse = false;
                for (let i = 0; i < DECISION && !blesse && !essai.fini; i++) {
                    const appui = commandes.appui && i === 0;
                    essai.invincible = 0;
                    blesse = avancer(essai, { ...commandes, appui }).includes('blessure');
                }
                if (blesse) continue;
                if (essai.fini === 'gagne') return essai.temps;
                const cle = empreinte(essai);
                if (!suivantes.has(cle)) suivantes.set(cle, essai);
            }
        }
        parties = [...suivantes.values()];
        if (parties.length > largeur) {
            // Contre un boss, les parties les plus avancées d'abord ; sinon un échantillon régulier.
            parties.sort(
                (a, b) => (a.boss?.pv ?? 0) - (b.boss?.pv ?? 0) || a.oiseau.y - b.oiseau.y
            );
            const pas = parties.length / largeur;
            parties = Array.from({ length: largeur }, (_, i) => parties[Math.floor(i * pas)]);
        }
    }
    return null;
}

const PREMIER_BOSS = NIVEAUX.find(({ type }) => type === 'boss');

describe('règles du mode aventure', () => {
    for (const niveau of NIVEAUX) {
        for (const difficulte of ['easy', 'normal', 'hard']) {
            it(`${niveau.id} se gagne sans choc en ${difficulte}`, { timeout: 60_000 }, () => {
                expect(gagnerSansChoc(niveau, difficulte)).toBeGreaterThan(0);
            });
        }
    }

    it('donne à chaque monde sa façon de voler, deux niveaux et son boss', () => {
        const mondes = Object.keys(MONDES);
        expect(new Set(mondes.map((monde) => MONDES[monde].vol)).size).toBe(12);
        for (const monde of mondes) {
            const types = NIVEAUX.filter((n) => n.monde === monde && !n.relais).map((n) => n.type);
            expect(types).toEqual(['parcours', 'parcours', 'boss']);
            expect(VOLS[MONDES[monde].vol].consigne).toBeTruthy();
        }
        expect(new Set(NIVEAUX.map(({ boss }) => boss).filter(Boolean)).size).toBe(13);
    });

    it('ouvre les épreuves une à une, jusqu’au Silence', () => {
        const ouvertes = (gagnes) => NIVEAUX.filter((_, i) => estOuvert(i, gagnes)).length;
        const gagnes = [];
        NIVEAUX.forEach(({ id }, i) => {
            expect(ouvertes(gagnes)).toBe(i + 1);
            gagnes.push(id);
        });
        expect(NIVEAUX.at(-1).id).toBe('final');
    });

    it('contre le Silence, chaque note passe le relais au personnage suivant', () => {
        const etat = creerPartie(NIVEAUX.at(-1));
        const vus = [];
        while (!etat.fini) {
            vus.push(etat.monde);
            const { x, y } = etat.oiseau;
            etat.tirs = [{ type: 'note', x, y, base: y, vitesse: 0, age: 0 }];
            expect(avancer(etat)).toContain('riff');
        }
        expect(vus).toEqual(Object.keys(MONDES));
        expect(avancement(etat)).toBe(1);
    });

    it('perd sans rien faire, un cœur par rebond au sol', () => {
        const etat = creerPartie(NIVEAUX[0]);
        let blessures = 0;
        while (!etat.fini) blessures += avancer(etat).filter((nom) => nom === 'blessure').length;
        expect(etat.fini).toBe('perdu');
        expect(blessures).toBe(etat.coeursMax);
        expect(etat.oiseau.y).toBeLessThanOrEqual(SOL_Y);
    });

    it('protège le joueur juste après une blessure', () => {
        const etat = creerPartie(NIVEAUX[0]);
        etat.invincible = 0;
        etat.oiseau.y = SOL_Y;
        expect(avancer(etat)).toContain('blessure');
        etat.oiseau.y = SOL_Y;
        expect(avancer(etat)).not.toContain('blessure');
    });

    it('le rayon prévient avant de blesser', () => {
        const etat = creerPartie(PREMIER_BOSS);
        etat.invincible = 0;
        etat.boss.attente = 9999;
        etat.tirs = [{ type: 'rayon', x: 0, y: 230, h: 60, age: 0 }];
        for (let i = 0; i < 61; i++) {
            etat.oiseau.y = 230;
            expect(avancer(etat)).not.toContain('blessure');
        }
        etat.oiseau.y = 230;
        expect(avancer(etat)).toEqual(expect.arrayContaining(['tir', 'blessure']));
    });

    it('attraper la note blesse le boss et efface ses attaques', () => {
        const etat = creerPartie(PREMIER_BOSS);
        const { x, y } = etat.oiseau;
        etat.tirs = [
            { type: 'note', x, y, base: y, vitesse: 0, age: 0 },
            { type: 'disque', x: 200, y, vitesse: 1 },
        ];
        expect(avancer(etat)).toContain('riff');
        expect(etat.boss.pv).toBe(5);
        expect(etat.tirs).toEqual([]);
    });

    it('est rejouable à l’identique', () => {
        const temps = () => gagnerSansChoc(PREMIER_BOSS, 'normal');
        expect(temps()).toBe(temps());
    });
});
