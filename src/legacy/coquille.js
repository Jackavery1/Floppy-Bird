/** Autour du canvas, le décor du monde continue : même ciel, même sol, un peu plus sombres. */
import { H, L } from './pinceaux.js';

/** Couleurs trop fines pour se voir une fois étirées. */
const HAUTEUR_MIN = 6;
/** On ne regarde que les bords : un soleil ou une horloge au milieu ne déborde pas. */
const BORD = 26;
const ASSOMBRI = 0.8;

const style = () => document.documentElement.style;

/** La couleur la plus présente au bord de chaque ligne, en bandes. @param {CanvasRenderingContext2D} c */
function bandes(c) {
    const { data } = c.getImageData(0, 0, L, H);
    const lignes = Array.from({ length: H }, (_, y) => {
        const vues = new Map();
        for (let k = 0; k < BORD * 2; k++) {
            const x = k < BORD ? k : L - 1 - (k - BORD);
            const i = (y * L + x) * 4;
            const couleur = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
            vues.set(couleur, (vues.get(couleur) ?? 0) + 1);
        }
        return [...vues].sort((a, b) => b[1] - a[1])[0][0];
    });
    const resultat = [];
    for (const [y, couleur] of lignes.entries()) {
        const derniere = resultat.at(-1);
        if (derniere?.couleur === couleur || (derniere && y - derniere.debut < HAUTEUR_MIN))
            derniere.fin = y + 1;
        else resultat.push({ couleur, debut: y, fin: y + 1 });
    }
    return resultat;
}

const sombre = (couleur) =>
    `rgb(${[16, 8, 0].map((d) => Math.round(((couleur >> d) & 255) * ASSOMBRI)).join(' ')})`;

function degrade(scene, cle) {
    const c = scene.textures.get(cle).getSourceImage().getContext('2d');
    const arrets = bandes(c).map(({ couleur, fin }, i, toutes) => {
        const bas =
            i === toutes.length - 1
                ? '100%'
                : `calc(var(--jeu-haut, 0px) + var(--jeu-hauteur, 100vh) * ${(fin / H).toFixed(4)})`;
        return `${sombre(couleur)} 0 ${bas}`;
    });
    return `linear-gradient(${arrets.join(',')})`;
}

const faits = new Map();
let actuel = null;

/** @param {any} scene @param {string} nom décor, déjà dessiné @param {number} [vie] de 0, éteint, à 1 */
export function prolongerDecor(scene, nom, vie = 1) {
    ranimerCoquille(vie);
    if (nom === actuel) return;
    actuel = nom;
    if (!faits.has(nom))
        faits.set(
            nom,
            ['', '-gris'].map((fin) => degrade(scene, `lg-decor-${nom}${fin}`))
        );
    const [couleur, gris] = faits.get(nom);
    style().setProperty('--decor', couleur);
    style().setProperty('--decor-gris', gris);
}

/** Les couleurs reviennent autour du jeu en même temps que dedans. @param {number} vie */
export const ranimerCoquille = (vie) => style().setProperty('--decor-vie', vie.toFixed(2));

export function rendreCoquille() {
    actuel = null;
    for (const nom of ['--decor', '--decor-gris', '--decor-vie']) style().removeProperty(nom);
}
