/** Affiche les obstacles, les notes et les courants d'un parcours, fini ou sans fin. */
import { GAME_CONFIG } from '../config.js';
import { OISEAU_X } from './logique.js';
import { DEPART_OBSTACLES, LARGEUR_OBSTACLE } from './parcours.js';
import { SOL_Y } from './vols.js';

const L = GAME_CONFIG.width;
/** Ce qui tient à l'écran, avec un peu d'avance. */
const COLONNES = 12;
const NOTES = 20;
const FLECHES = 7;
const CLAIR = 0xffffff;

/** Un courant : une colonne plus claire, et des flèches qui montrent où il pousse. */
function dessinerCourant(g, x, large, sens, temps) {
    g.fillStyle(CLAIR, 0.1).fillRect(x, 0, large, SOL_Y);
    for (let i = 0; i < FLECHES; i++) {
        const tour = SOL_Y + 40;
        const place = (i * (tour / FLECHES) + temps * 2.6) % tour;
        const y = (sens < 0 ? tour - place : place) - 20;
        const cx = x + large * (0.25 + 0.5 * ((i * 0.37) % 1));
        g.fillStyle(CLAIR, 0.55);
        for (let k = 0; k < 4; k++)
            g.fillRect(cx - 2 - k * 3, y - sens * k * 3, 4, 3).fillRect(
                cx - 2 + k * 3,
                y - sens * k * 3,
                4,
                3
            );
    }
}

/**
 * Les objets sont réutilisés : une partie sans fin n'en crée jamais de nouveaux.
 * @param {any} etat
 * @param {{ cle: string, obstacle: (cle: string) => any, note: () => any, graphique: any }} outils
 */
export function creerVueParcours(etat, { cle, obstacle, note, graphique }) {
    const { niveau } = etat;
    const nombre = Math.min(COLONNES, etat.infini ? COLONNES : etat.obstacles.length);
    const colonnes = Array.from({ length: nombre }, () => ({
        haut: obstacle(cle).setOrigin(0, 1).setFlipY(true),
        bas: obstacle(cle).setOrigin(0, 0),
        milieu: obstacle(cle).setOrigin(0, 0),
    }));
    const notes = Array.from({ length: etat.boss ? 0 : NOTES }, note);

    /** Une ouverture, deux ouvertures, ou un bloc qui tient au sol, au plafond ou en l'air. */
    function placer({ haut, bas, milieu }, { y, ecart, bloc, autre, aise }, x) {
        let [dessus, dessous] = [y - ecart / 2, y + ecart / 2];
        if (bloc) {
            const auPlafond = dessus <= 0;
            milieu.setVisible(false);
            haut.setVisible(auPlafond).setPosition(x, dessous);
            bas.setVisible(!auPlafond).setPosition(x, dessus);
            bas.setCrop(0, 0, LARGEUR_OBSTACLE, ecart);
            return;
        }
        milieu.setVisible(Boolean(autre));
        if (autre) {
            const [dessus2, dessous2] = [
                y + autre - (ecart * aise) / 2,
                y + autre + (ecart * aise) / 2,
            ];
            const [debut, fin] = [Math.min(dessous, dessous2), Math.max(dessus, dessus2)];
            milieu.setPosition(x, debut).setCrop(0, 0, LARGEUR_OBSTACLE, Math.max(0, fin - debut));
            [dessus, dessous] = [Math.min(dessus, dessus2), Math.max(dessous, dessous2)];
        }
        haut.setVisible(true).setPosition(x, dessus);
        bas.setVisible(true).setPosition(x, dessous).setCrop();
    }

    function dessinerCourants(distance) {
        graphique.clear();
        if (etat.souffle) dessinerCourant(graphique, 0, L, Math.sign(etat.souffle), etat.temps);
        const { courants } = niveau;
        if (!courants) return;
        const depart = DEPART_OBSTACLES - distance;
        // `courantA` compte depuis la place de l'oiseau : même repère ici.
        const premier = Math.max(0, Math.floor((-OISEAU_X - depart) / courants.tous));
        for (let i = premier; depart + i * courants.tous < L; i++) {
            const sens = i % 2 ? 1 : -1;
            const x = depart + i * courants.tous;
            if (x < etat.fin - distance)
                dessinerCourant(graphique, x, courants.large, sens, etat.temps);
        }
    }

    return function dessiner(distance) {
        dessinerCourants(distance);
        let libre = 0;
        for (const o of etat.obstacles) {
            const x = o.x - distance;
            if (x < -LARGEUR_OBSTACLE - 4) continue;
            if (x > L + 4 || libre >= colonnes.length) break;
            placer(colonnes[libre++], o, x);
        }
        for (; libre < colonnes.length; libre++)
            for (const objet of Object.values(colonnes[libre])) objet.setVisible(false);
        let n = 0;
        for (const { x: place, y, prise } of etat.notes) {
            const x = place - distance;
            if (prise || x < -20 || x > L + 20 || n >= notes.length) continue;
            notes[n++].setVisible(true).setPosition(x, y + 3 * Math.sin(etat.temps * 0.08 + place));
        }
        for (; n < notes.length; n++) notes[n].setVisible(false);
    };
}
