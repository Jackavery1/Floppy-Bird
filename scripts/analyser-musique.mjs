/**
 * Trouve le tempo d'un morceau et le meilleur endroit où le faire tourner en boucle.
 * Entrée : le son en mono à `CADENCE` échantillons par seconde.
 */
export const CADENCE = 11025;
const PAS = 128;
const FENETRE = 1024;
const IMAGES_PAR_S = CADENCE / PAS;
const TEMPO_MIN = 80;
const TEMPO_MAX = 180;
/** Longueurs essayées, en mesures de quatre temps. */
const MESURES = [16, 24, 32, 40, 48];
const DUREE_MIN = 35;
const DUREE_MAX = 85;
/** Bandes de fréquences comparées : de la grosse caisse aux cymbales. */
const BANDES = [40, 90, 150, 220, 300, 400, 530, 700, 920, 1200, 1600, 2100, 2800, 3700, 5000];
/** Le début du morceau est joué une fois : s'il est long, le fichier l'est aussi. */
const DEBUT_MAX = 45;
const PRIX_ATTENTE = 0.002;
/** Autour du raccord, on compare quatre mesures. */
const MESURES_COMPAREES = 4;

/** Transformée de Fourier sur place, taille puissance de deux. */
function fourier(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
            [re[i], re[j]] = [re[j], re[i]];
            [im[i], im[j]] = [im[j], im[i]];
        }
    }
    for (let taille = 2; taille <= n; taille <<= 1) {
        const angle = (-2 * Math.PI) / taille;
        const moitie = taille >> 1;
        for (let k = 0; k < moitie; k++) {
            const c = Math.cos(angle * k);
            const s = Math.sin(angle * k);
            for (let i = k; i < n; i += taille) {
                const j = i + moitie;
                const x = re[j] * c - im[j] * s;
                const y = re[j] * s + im[j] * c;
                re[j] = re[i] - x;
                im[j] = im[i] - y;
                re[i] += x;
                im[i] += y;
            }
        }
    }
}

/** Énergie par bande, en échelle logarithmique, et force des attaques, image par image. */
export function decrire(son) {
    const images = Math.max(0, Math.floor((son.length - FENETRE) / PAS));
    const bandes = [];
    const attaques = new Float32Array(images);
    const re = new Float64Array(FENETRE);
    const im = new Float64Array(FENETRE);
    const bords = BANDES.map((f) => Math.round((f * FENETRE) / CADENCE));
    for (let i = 0; i < images; i++) {
        for (let k = 0; k < FENETRE; k++) {
            re[k] = son[i * PAS + k] * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / FENETRE));
            im[k] = 0;
        }
        fourier(re, im);
        const image = new Float32Array(BANDES.length - 1);
        for (let b = 0; b < image.length; b++) {
            let energie = 0;
            for (let k = bords[b]; k < Math.max(bords[b] + 1, bords[b + 1]); k++)
                energie += re[k] ** 2 + im[k] ** 2;
            image[b] = Math.log10(1e-4 + energie);
            if (i) attaques[i] += Math.max(0, image[b] - bandes[i - 1][b]);
        }
        bandes.push(image);
    }
    return { bandes, attaques };
}

/** Somme des attaques posées sur une grille régulière, au quart de temps près. */
function forceDeLaGrille(attaques, periode, phase) {
    let somme = 0;
    let n = 0;
    for (let t = phase; t < attaques.length - 1; t += periode, n++) {
        const i = Math.floor(t);
        const part = t - i;
        somme += attaques[i] * (1 - part) + attaques[i + 1] * part;
    }
    return somme / Math.max(1, n);
}

function meilleurePhase(attaques, periode, pas = 1) {
    let meilleur = { force: -1, phase: 0 };
    for (let phase = 0; phase < periode; phase += pas) {
        const force = forceDeLaGrille(attaques, periode, phase);
        if (force > meilleur.force) meilleur = { force, phase };
    }
    return meilleur;
}

/** @returns {number} tempo en battements par minute */
export function trouverTempo(attaques) {
    const moyenne = attaques.reduce((a, b) => a + b, 0) / attaques.length;
    const centre = attaques.map((a) => a - moyenne);
    const correlation = (decalage) => {
        const d = Math.round(decalage);
        let somme = 0;
        for (let i = 0; i + d < centre.length; i++) somme += centre[i] * centre[i + d];
        return somme / (centre.length - d);
    };
    let meilleur = { score: -Infinity, bpm: 120 };
    for (let bpm = TEMPO_MIN; bpm <= TEMPO_MAX; bpm += 0.5) {
        const temps = (60 * IMAGES_PAR_S) / bpm;
        let score = 0;
        for (const [multiple, poids] of [
            [1, 1],
            [2, 1],
            [4, 1.5],
            [8, 1],
        ])
            score += poids * correlation(temps * multiple);
        if (score > meilleur.score) meilleur = { score, bpm };
    }
    // Un tempo faux de 0,1 décale la boucle : on affine sur tout le morceau.
    let fin = { force: -1, bpm: meilleur.bpm };
    for (let bpm = meilleur.bpm - 1; bpm <= meilleur.bpm + 1; bpm += 0.02) {
        const { force } = meilleurePhase(attaques, (60 * IMAGES_PAR_S) / bpm, 2);
        if (force > fin.force) fin = { force, bpm };
    }
    // Suno vise presque toujours un tempo entier.
    const entier = Math.round(fin.bpm);
    return Math.abs(entier - fin.bpm) <= 0.06 ? entier : Number(fin.bpm.toFixed(2));
}

/** Écart entre deux passages : 0 = identiques. */
function ecart(bandes, a, b, longueur) {
    let somme = 0;
    let n = 0;
    for (let i = 0; i < longueur; i += 2) {
        const x = bandes[a + i];
        const y = bandes[b + i];
        if (!x || !y) return Infinity;
        for (let k = 0; k < x.length; k++) somme += (x[k] - y[k]) ** 2;
        n += x.length;
    }
    return Math.sqrt(somme / n);
}

/** Décale le raccord de quelques millisecondes pour que les deux ondes se suivent. */
function affiner(son, debut, duree) {
    const marge = Math.round(0.008 * CADENCE);
    const large = Math.round(0.25 * CADENCE);
    const a = Math.round(debut * CADENCE);
    const b = Math.round((debut + duree) * CADENCE);
    let meilleur = { score: -Infinity, d: 0 };
    for (let d = -marge; d <= marge; d++) {
        let xy = 0;
        let yy = 1e-9;
        for (let i = -large; i < large; i++) {
            const y = son[b + d + i] ?? 0;
            xy += (son[a + i] ?? 0) * y;
            yy += y * y;
        }
        const score = xy / Math.sqrt(yy);
        if (score > meilleur.score) meilleur = { score, d };
    }
    return duree + meilleur.d / CADENCE;
}

/**
 * @param {Float32Array} son
 * @returns {{ bpm: number, mesures: number, debut: number, duree: number, ecart: number }}
 */
export function trouverBoucle(son) {
    const { bandes, attaques } = decrire(son);
    const bpm = trouverTempo(attaques);
    const temps = (60 * IMAGES_PAR_S) / bpm;
    const mesure = temps * 4;
    const { phase } = meilleurePhase(attaques, temps);
    const compare = Math.round(mesure * MESURES_COMPAREES);
    let meilleur = null;
    for (const mesures of MESURES) {
        const secondes = (mesures * mesure) / IMAGES_PAR_S;
        if (secondes < DUREE_MIN || secondes > DUREE_MAX) continue;
        // Après l'entrée du morceau, et sans mordre sur sa conclusion.
        for (let t = phase + mesure * 2; ; t += temps) {
            const a = Math.round(t);
            const b = Math.round(t + mesures * mesure);
            if (t > DEBUT_MAX * IMAGES_PAR_S || b + compare > bandes.length - 5 * IMAGES_PAR_S)
                break;
            const avant = Math.min(a, compare);
            // La boucle est bonne si la suite du morceau ressemble à son début, et l'inverse avant.
            const score =
                (ecart(bandes, a, b, compare) + ecart(bandes, a - avant, b - avant, avant)) / 2;
            const cout = score + (PRIX_ATTENTE * t) / IMAGES_PAR_S;
            if (!meilleur || cout < meilleur.cout) meilleur = { cout, score, mesures, a, secondes };
        }
    }
    if (!meilleur) throw new Error('morceau trop court : il faut au moins une minute');
    // Une attaque se voit dès qu'elle entre au bout de la fenêtre.
    const debut = (meilleur.a * PAS + FENETRE) / CADENCE - 0.005;
    return {
        bpm,
        mesures: meilleur.mesures,
        debut: Number(debut.toFixed(3)),
        duree: affiner(son, debut, meilleur.secondes),
        ecart: Number(meilleur.score.toFixed(3)),
    };
}
