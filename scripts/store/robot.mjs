/**
 * Joue une épreuve sans se cogner, pour les images du store. Le jeu n'a pas de hasard : la suite
 * d'appuis trouvée ici donne exactement la même partie dans le navigateur.
 */
import { avancer, creerPartie } from '../../src/legacy/logique.js';
import { NIVEAUX } from '../../src/legacy/niveaux.js';

/** Une décision tous les huit pas (0,13 s), au rythme d'un humain. */
const DECISION = 8;
const FAISCEAU = 160;

const copier = (etat) => ({
    ...etat,
    oiseau: { ...etat.oiseau },
    boss: etat.boss && { ...etat.boss },
    tirs: etat.tirs.map((tir) => ({ ...tir })),
    notes: etat.notes.map((note) => ({ ...note })),
});

const empreinte = ({ oiseau: o, boss, notesPrises }) =>
    [Math.round(o.y / 6), Math.round(o.vy), o.sens, o.rang, boss?.pv, notesPrises].join();

/** Un boss touché compte plus que tout ; coller au plafond cache le héros derrière les cœurs. */
const valeur = ({ etat, cache }) =>
    etat.notesPrises - (etat.boss?.pv ?? 0) * 4 - cache * (etat.boss ? 0.5 : 0);

/** Garde les meilleures parties et un échantillon régulier des autres. */
function trier(parties) {
    if (parties.length <= FAISCEAU) return parties;
    parties.sort((a, b) => valeur(b) - valeur(a) || a.etat.oiseau.y - b.etat.oiseau.y);
    const tete = parties.slice(0, FAISCEAU / 2);
    const reste = parties.slice(FAISCEAU / 2);
    const pas = reste.length / (FAISCEAU / 2);
    return [...tete, ...Array.from({ length: FAISCEAU / 2 }, (_, i) => reste[Math.floor(i * pas)])];
}

/** @param {string} id @param {number} pasVoulus @returns {{ appui: boolean, tenu: boolean, cible: number }[]} */
export function jouerSansChoc(id, pasVoulus) {
    const depart = creerPartie(NIVEAUX.find((niveau) => niveau.id === id));
    let parties = [{ etat: depart, choix: null, avant: null, cache: 0 }];
    for (let temps = 0; temps < pasVoulus; temps += DECISION) {
        const suivantes = new Map();
        for (const partie of parties) {
            const possibles =
                partie.etat.vol === 'theremine'
                    ? [70, 150, 230, 310, 390].map((cible) => ({ cible, appui: false }))
                    : [{ appui: false }, { appui: true }];
            for (const choix of possibles) {
                const etat = copier(partie.etat);
                let blesse = false;
                for (let i = 0; i < DECISION && !blesse && !etat.fini; i++) {
                    etat.invincible = 0;
                    const commandes = { ...commande(choix), appui: choix.appui && i === 0 };
                    blesse = avancer(etat, commandes).includes('blessure');
                }
                const cle = empreinte(etat);
                if (blesse || etat.fini || suivantes.has(cle)) continue;
                const { y } = etat.oiseau;
                const cache = partie.cache * 0.9 + (y < 90 || y > 380 ? 1 : 0);
                suivantes.set(cle, { etat, choix, avant: partie, cache });
            }
        }
        if (suivantes.size === 0) throw new Error(`${id} : aucune partie sans choc`);
        parties = trier([...suivantes.values()]);
    }
    const appuis = [];
    let maillon = parties.reduce((a, b) => (valeur(b) > valeur(a) ? b : a));
    for (; maillon.avant; maillon = maillon.avant) {
        for (let i = DECISION - 1; i >= 0; i--)
            appuis.unshift({ ...commande(maillon.choix), appui: maillon.choix.appui && i === 0 });
    }
    return appuis;
}

const commande = ({ appui, cible = 230 }) => ({ appui, tenu: appui, cible });
