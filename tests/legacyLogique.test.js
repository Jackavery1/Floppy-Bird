import { describe, expect, it } from 'vitest';
import {
    avancer,
    avancement,
    creerPartie,
    HAUTEUR_RAYON,
    LARGEUR_OBSTACLE,
    OISEAU_X,
} from '../src/legacy/logique.js';
import { estOuvert, MONDES, NIVEAUX } from '../src/legacy/niveaux.js';
import { DEMI_H, deplacer, SOL_Y, VOLS } from '../src/legacy/vols.js';

/** Hauteur à viser face au boss : l'onde ou la note qui arrive, hors du rayon annoncé. */
function viser(etat) {
    const { x } = etat.oiseau;
    let cible = 240;
    const devant = etat.tirs.filter((tir) => tir.type !== 'rayon' && tir.x > x - 30);
    const onde = devant.find((tir) => tir.type === 'onde' && tir.x < 230);
    const note = devant.find((tir) => tir.type === 'note');
    const [disque] = devant.filter((tir) => tir.type === 'disque');
    if (onde) cible = onde.y;
    else if (note) cible = note.y;
    else if (disque) cible = disque.y > 240 ? disque.y - 58 : disque.y + 58;
    const rayon = etat.tirs.find((tir) => tir.type === 'rayon');
    if (rayon && Math.abs(cible - rayon.y) < HAUTEUR_RAYON)
        cible = rayon.y > 240 ? rayon.y - 75 : rayon.y + 75;
    return cible;
}

function combattre(difficulte) {
    const etat = creerPartie(BOSS, difficulte);
    while (!etat.fini && etat.temps < 60 * 240) {
        const { y, vy } = etat.oiseau;
        avancer(etat, { appui: vy >= 0 && y > viser(etat) + 16 });
    }
    return etat;
}

/** Une décision tous les huit pas (0,13 s) : pas plus vite qu'un humain. */
const DECISION = 8;
/** Pixels gardés libres autour de l'oiseau : le trajet trouvé ne frôle rien. */
const MARGE = 6;

/** Cherche toutes les trajectoires possibles ; rend le nombre de décisions encore ouvertes. */
function trajetsSansChoc(niveau, difficulte) {
    const modele = creerPartie(niveau, difficulte);
    const vitesse = niveau.vitesse * modele.reglage.vitesse;
    const fin = modele.obstacles.at(-1).x + 60;
    const choix =
        niveau.vol === 'theremine'
            ? [110, 180, 250, 320, 390].map((cible) => ({ cible }))
            : [{}, { tenu: true, appui: true }];
    let etats = [{ ...modele.oiseau }];
    let temps = 0;
    while (temps * vitesse < fin && etats.length) {
        const suivants = new Map();
        for (const depart of etats) {
            for (const commandes of choix) {
                const oiseau = { ...depart };
                let libre = true;
                for (let i = 1; i <= DECISION && libre; i++) {
                    const pas = temps + i;
                    const appui = commandes.appui && i === 1;
                    if (deplacer(oiseau, niveau.vol, { ...commandes, appui }, pas)) libre = false;
                    for (const { x: x0, centre, ecart, phase } of modele.obstacles) {
                        const x = x0 - pas * vitesse;
                        if (x > OISEAU_X + 12 || x + LARGEUR_OBSTACLE < OISEAU_X - 12) continue;
                        const angle = pas * (niveau.rythme ?? 0.03) + phase;
                        const y = centre + niveau.balancement * Math.sin(angle);
                        if (Math.abs(oiseau.y - y) > ecart / 2 - DEMI_H - MARGE) libre = false;
                    }
                }
                if (!libre) continue;
                const { y, vy, sens, replonge } = oiseau;
                suivants.set(
                    [Math.round(y / 3), Math.round(vy * 2), sens, replonge].join(),
                    oiseau
                );
            }
        }
        etats = [...suivants.values()];
        temps += DECISION;
    }
    return etats.length;
}

const BOSS = NIVEAUX.find(({ type }) => type === 'boss');
const PARCOURS = NIVEAUX.filter(({ type }) => type === 'parcours');

describe('règles du mode aventure', () => {
    for (const difficulte of ['easy', 'normal', 'hard']) {
        it(`le boss se bat en ${difficulte}`, () => {
            const etat = combattre(difficulte);
            expect(etat.fini).toBe('gagne');
            expect(avancement(etat)).toBe(1);
        });
        for (const niveau of PARCOURS) {
            it(`${niveau.id} se franchit sans choc en ${difficulte}`, () => {
                expect(trajetsSansChoc(niveau, difficulte)).toBeGreaterThan(0);
            });
        }
    }

    it('donne à chaque monde sa façon de voler', () => {
        const vols = Object.keys(MONDES).map(
            (monde) => NIVEAUX.find((niveau) => niveau.monde === monde).vol
        );
        expect(new Set(vols).size).toBe(Object.keys(MONDES).length);
        for (const vol of vols) expect(VOLS[vol].consigne).toBeTruthy();
    });

    it('ouvre les autres mondes après le boss de Riffbec', () => {
        expect(NIVEAUX.map((_, i) => estOuvert(i, [])).filter(Boolean)).toHaveLength(1);
        expect(estOuvert(1, ['riffbec-1'])).toBe(true);
        expect(estOuvert(3, ['riffbec-1', 'riffbec-2'])).toBe(false);
        expect(estOuvert(9, [BOSS.id])).toBe(true);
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
        const etat = creerPartie(BOSS);
        etat.invincible = 0;
        etat.boss.attente = 9999;
        etat.tirs = [{ type: 'rayon', x: 0, y: 230, age: 0 }];
        for (let i = 0; i < 61; i++) {
            etat.oiseau.y = 230;
            expect(avancer(etat)).not.toContain('blessure');
        }
        etat.oiseau.y = 230;
        expect(avancer(etat)).toEqual(expect.arrayContaining(['tir', 'blessure']));
    });

    it('attraper la note blesse le boss et efface ses attaques', () => {
        const etat = creerPartie(BOSS);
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
        expect(combattre('normal').temps).toBe(combattre('normal').temps);
    });
});
