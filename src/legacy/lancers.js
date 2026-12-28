/** Le départ de chaque attaque : ce que lance un boss, ou le piège d'un niveau. */
import { borner, HAUTEUR_RAYON } from './attaques.js';
import { SOL_Y } from './vols.js';

const HAUTEURS = [230, 300, 180, 320, 250, 200, 280];

const hauteur = (tour) => HAUTEURS[tour % HAUTEURS.length];

const rayon = (y, h = HAUTEUR_RAYON, retard = 0) => ({ type: 'rayon', x: 0, y, h, age: -retard });

/** Un mur percé qui défile. `forme` décide de son dessin et de ce qui bouge pendant la course. */
const mur = (forme, x, vitesse, reglages) => ({
    type: 'mur',
    forme,
    x,
    vitesse,
    larg: 14,
    haut: 0,
    bas: SOL_Y,
    age: 0,
    ...reglages,
});
/** Un projectile : sa course vient de sa vitesse, d'une chute ou d'un balancement. */
const proj = (forme, x, y, reglages) => ({
    type: 'proj',
    forme,
    x,
    y,
    vx: 2,
    vy: 0,
    chute: 0,
    r: 12,
    age: 0,
    ...reglages,
});

/**
 * @typedef {{ x: number, tour: number, vitesse: number, ecart: number }} Depart
 * @type {Record<string, (etat: any, depart: Depart) => any[]>}
 */
export const CREER = {
    onde: (_etat, { x, tour, vitesse, ecart }) => [
        { type: 'onde', x, y: hauteur(tour), ecart, vitesse },
    ],
    /** Trois ondes serrées, dont l'ouverture se décale peu à peu. */
    grille: (_etat, { x, tour, vitesse, ecart }) => {
        const pente = tour % 2 ? 34 : -34;
        return [0, 1, 2].map((i) => ({
            type: 'onde',
            x: x + i * 104,
            y: hauteur(tour) * 0.6 + 96 + pente * (i - 1),
            ecart,
            vitesse,
        }));
    },
    /** Vise la hauteur de l'oiseau. */
    rayon: ({ oiseau }) => [rayon(borner(oiseau.y, 70, SOL_Y - 50))],
    /** Deux barres fixes : le salut est entre elles, ou dehors. */
    double: (_etat, { tour }) => (tour % 2 ? [120, 350] : [60, 235, 410]).map((y) => rayon(y, 64)),
    /** Quatre becs plantés à intervalles réguliers. */
    pics: (_etat, { tour }) => [0, 1, 2, 3].map((i) => rayon((tour % 2 ? 22 : 72) + i * 118, 40)),
    /** Une moitié de l'écran, puis l'autre. */
    moitie: (_etat, { tour }) => [rayon(tour % 2 ? 105 : SOL_Y - 105, 210)],
    /** Deux mâchoires se referment : reste entre elles. */
    etau: (_etat, { tour, ecart }) => [{ type: 'etau', x: 0, y: hauteur(tour), ecart, age: 0 }],
    disques: ({ oiseau }, { x, vitesse }) =>
        [0, -118, 118].map((decalage, i) => ({
            type: 'disque',
            x: x + i * 34,
            y: borner(oiseau.y + decalage, 30, SOL_Y - 30),
            vitesse,
        })),
    /** Trois projectiles lancés en cloche. */
    bombes: (_etat, { x, vitesse }) =>
        [-6.6, -4.4, -1.8].map((vy, i) => ({
            type: 'bombe',
            x: x + i * 30,
            y: 250,
            vy,
            vitesse: vitesse * 0.86,
        })),
    /** Un projectile lent qui suit l'oiseau. */
    tete: (_etat, { x, tour, vitesse }) => [
        { type: 'tete', x, y: hauteur(tour), vitesse: vitesse * 0.8 },
    ],
    /** Un long corps qui ondule : on passe au-dessus ou au-dessous. */
    serpent: (_etat, { x, tour, vitesse }) =>
        Array.from({ length: 9 }, (_, i) => ({
            type: 'anneau',
            x: x + i * 19,
            y: 0,
            base: tour % 2 ? 338 : 132,
            rang: i,
            age: 0,
            vitesse,
        })),
    boomerang: (_etat, { x, tour }) => [
        { type: 'boomerang', x, y: 0, base: hauteur(tour), sens: tour % 2 ? 1 : -1, age: 0 },
    ],
    /** Le boss se jette sur la ligne où il se trouve. */
    charge: ({ boss }) => [{ type: 'charge', x: 0, y: boss.y, h: 96, age: 0 }],

    // Larsen : le son qui tourne en rond.
    vibre: (_etat, { x, tour, vitesse, ecart }) => [
        mur('vibre', x, vitesse * 0.92, { y: hauteur(tour), ecart, phase: tour }),
    ],
    // Marteau-Pilon : tout ce qui tombe.
    presse: () => [{ type: 'presse', haut: 0, age: 0 }],
    enclumes: (_etat, { vitesse, tour }) =>
        [0, 1, 2, 3].map((i) =>
            proj('enclume', 190 + ((i * 3 + tour) % 4) * 52, -30 - i * 74, {
                vx: vitesse * 0.62,
                vy: 2.1,
                chute: 0.022,
                r: 13,
            })
        ),
    secousse: (_etat, { x, vitesse }) =>
        [0, 150].map((d) => mur('secousse', x + d, vitesse * 1.15, { bas: SOL_Y - 92, larg: 40 })),
    // Fusion : le sol s'ouvre.
    geysers: (_etat, { x, tour, vitesse }) =>
        [0, 1, 2].map((i) =>
            mur('geyser', x + i * 112, vitesse * 0.9, {
                larg: 34,
                h: [230, 130, 280][(i + tour) % 3],
            })
        ),
    meteore: ({ oiseau }, { x, vitesse }) => {
        const vx = vitesse * 0.95;
        const pas = (x + 40 - oiseau.x) / vx;
        return [
            proj('meteore', x + 40, -40, { vx, vy: (borner(oiseau.y, 60, 400) + 40) / pas, r: 24 }),
        ];
    },
    // Congère : la montagne descend.
    stalactites: (_etat, { x, tour, vitesse }) =>
        [0, 1, 2].map((i) =>
            mur('glace', x + i * 112, vitesse * 0.9, {
                larg: 34,
                h: [150, 270, 210][(i + tour) % 3],
            })
        ),
    boule: (_etat, { x, vitesse }) => [
        proj('boule', x, SOL_Y - 26, { vx: vitesse * 0.78, r: 22, grossit: 0.34, roule: true }),
    ],
    bourrasque: (etat, { tour }) => {
        etat.souffle = tour % 2 ? 100 : -100;
        return [0, 1, 2].map((i) =>
            proj('flocon', 250 + i * 66, hauteur(tour + i), { vx: 2.3, sway: 26, r: 10 })
        );
    },
    // L'Abyssal : le fond remonte.
    tentacules: (_etat, { x, tour, vitesse }) =>
        [0, 1, 2].map((i) =>
            mur('tentacule', x + i * 128, vitesse * 0.86, {
                larg: 26,
                h: 214,
                envers: (i + tour) % 2 === 1,
                phase: i * 2,
            })
        ),
    bulles: (_etat, { vitesse }) =>
        [0, 1, 2, 3, 4].map((i) =>
            proj('bulle', 150 + i * 52, SOL_Y + 20 + i * 46, {
                vx: vitesse * 0.5,
                vy: -2,
                sway: 14,
                r: 13,
            })
        ),
    encre: (etat) => {
        etat.noir = 230;
        return [];
    },
    // Cantor : il joue ses gammes.
    gamme: (_etat, { x, tour, vitesse }) =>
        [0, 1, 2, 3, 4, 5].map((i) =>
            proj('noire', x + i * 40, tour % 2 ? 70 + i * 62 : 400 - i * 62, { vx: vitesse, r: 11 })
        ),
    accords: (_etat, { tour }) =>
        (tour % 2 ? [70, 215, 360] : [140, 290, 430]).map((y) => rayon(y, 46)),
    // Court-Jus : jamais deux fois au même endroit.
    eclairs: ({ oiseau }) => {
        const y = borner(oiseau.y, 70, SOL_Y - 60);
        const pas = y > SOL_Y / 2 ? -104 : 104;
        return [0, 1, 2].map((i) => rayon(y + pas * i, 44, i * 26));
    },
    etincelles: (_etat, { x, tour, vitesse }) =>
        [-2, -1, 0, 1, 2].map((i) =>
            proj('etincelle', x, 230, {
                vx: vitesse * 0.9,
                vy: i * 1.15 + (tour % 2 ? 0.55 : -0.55),
                r: 9,
            })
        ),
    // Castagnettes : clac.
    machoires: (_etat, { x, tour, vitesse, ecart }) =>
        [0, 1].map((i) =>
            mur('machoire', x + i * 200, vitesse * 0.92, {
                larg: 30,
                y: hauteur(tour + i),
                ecart: ecart * 1.05,
            })
        ),
    sable: (_etat, { x, tour, vitesse }) => [
        mur('sable', x, vitesse * 1.05, {
            larg: 60,
            ...(tour % 2 ? { haut: 210 } : { bas: SOL_Y - 116 }),
            envers: tour % 2 === 1,
        }),
    ],
    // Grand Pic : il perd ses plumes.
    plumes: (_etat, { tour }) =>
        [0, 1, 2, 3].map((i) =>
            proj('plume', 150 + ((i * 2 + tour) % 4) * 58, -20 - i * 66, {
                vx: 1,
                vy: 1.7,
                sway: 30,
                r: 11,
            })
        ),
    // Corne de Brume : on ne voit plus rien, mais on l'entend.
    brouillard: (etat, { x, tour, vitesse, ecart }) => {
        etat.noir = 190;
        return [
            {
                type: 'onde',
                x: x + 40,
                y: hauteur(tour),
                ecart: ecart * 1.1,
                vitesse: vitesse * 0.9,
            },
        ];
    },
    sirene: (_etat, { x, tour, vitesse, ecart }) =>
        [0, 1, 2].map((i) => ({
            type: 'onde',
            x: x + i * 150,
            y: (i + tour) % 2 ? 160 : 320,
            ecart: ecart * 1.08,
            vitesse,
        })),
    // Le Rideau : un projecteur, et il faut rester dedans.
    projecteur: ({ oiseau }, { ecart }) => [
        {
            type: 'projecteur',
            base: borner(oiseau.y, 130, 330),
            y: 230,
            ecart: ecart * 0.94,
            age: 0,
        },
    ],
    masques: (_etat, { x, tour, vitesse }) =>
        [0, 1].map((i) =>
            proj('masque', x + i * 46, (i + tour) % 2 ? 90 : 380, {
                vx: vitesse * 0.8,
                vise: 0.9,
                r: 14,
            })
        ),
    // Coucou : toute la boutique y passe.
    engrenages: (_etat, { x, tour, vitesse }) =>
        [0, 1, 2].map((i) =>
            proj('engrenage', x + i * 116, (i + tour) % 2 ? 74 : SOL_Y - 74, {
                vx: vitesse * 0.9,
                r: 46,
                roule: true,
            })
        ),
    coucous: ({ oiseau }, { x, vitesse }) =>
        [0, 1, 2].map((i) =>
            proj('oisillon', x + i * 74, borner(oiseau.y + [0, 96, -96][i], 40, SOL_Y - 40), {
                vx: vitesse * 1.25,
                r: 11,
            })
        ),

    note: (_etat, { x, tour }) => [
        { type: 'note', x: x - 20, y: hauteur(tour), base: hauteur(tour), vitesse: 2.1, age: 0 },
    ],
};
