/** La seconde qui suit une épreuve : on savoure la victoire, ou on tombe, avant la fenêtre. */
import { intensite, melange } from './filmOutils.js';
import { SOL_Y } from './vols.js';

/** Le jeu retient son souffle un instant quand un coup porte. */
export const GEL_MS = { riff: 90, blessure: 70 };
export const DUREE_FIN = { parcours: 1300, boss: 1700, libre: 1000, perdu: 1000 };
const COULEURS = [0xff4d6d, 0xffd45a, 0x5ff2ff, 0xc9f26b, 0xffffff];
const CONFETTIS = 44;
const EXPLOSIONS = 5;

/**
 * @param {any} etat partie terminée @param {{ oiseau: any, boss: any, image: (cle: string) => any }} vue
 * @returns {(ms: number) => void} à appeler avec le temps passé depuis la fin
 */
export function creerFin(etat, { oiseau, boss, image }) {
    const { x, y, vy } = etat.oiseau;
    const depart = { sx: oiseau.scaleX, sy: oiseau.scaleY };
    oiseau.setAlpha(1);

    if (etat.fini === 'perdu')
        return (ms) => {
            const t = ms / 16.7;
            // Un petit sursaut, puis la chute.
            const chute = y + Math.min(vy, 0) * 2 - 4.6 * t + 0.32 * t * t;
            oiseau.setPosition(x - t * 0.4, Math.min(chute, SOL_Y - 6));
            oiseau.setRotation(chute < SOL_Y - 6 ? t * 0.16 * intensite() : Math.PI);
        };

    const centre = boss ? { x: boss.x, y: boss.y } : { x: 150, y: 210 };
    const papiers = Array.from({ length: CONFETTIS }, (_, i) => ({
        objet: image('pixel')
            .setTint(COULEURS[i % COULEURS.length])
            .setScale(1.2 + (i % 3) * 0.5),
        angle: i * 2.4,
        elan: 1.6 + ((i * 7) % 10) * 0.28,
        // Un boss éclate en plusieurs fois ; une arrivée, d'un coup.
        retard: boss ? (i % EXPLOSIONS) * 130 : (i % 3) * 90,
    }));
    return (ms) => {
        for (const { objet, angle, elan, retard } of papiers) {
            const t = Math.max(0, ms - retard) / 16.7;
            const freine = 30 * (1 - Math.exp(-t / 30));
            objet.setPosition(
                centre.x + Math.cos(angle) * elan * freine * 1.6,
                centre.y + Math.sin(angle) * elan * freine * 1.6 + 0.045 * t * t
            );
            objet.setRotation(t * 0.2).setAlpha(t > 0 ? Math.max(0, 1 - t / 80) : 0);
        }
        if (boss) {
            const part = Math.min(1, ms / 900);
            const tremble = 5 * (1 - part) * Math.sin(ms / 18) * intensite();
            boss.setPosition(centre.x + tremble, centre.y + part * part * 60);
            boss.setScale(1 - part * 0.5).setAlpha(1 - part * part);
            if (intensite() && ms % 180 < 60 && part < 1) boss.setTintFill(0xffffff);
            else boss.clearTint();
        }
        // Le héros fait une boucle, puis file vers la suite.
        const part = Math.min(1, ms / 1200);
        const boucle = Math.min(1, part / 0.55);
        const file = Math.max(0, (part - 0.5) / 0.5);
        const tour = boucle * Math.PI * 2;
        const rayon = 34 * Math.sin(Math.PI * boucle);
        oiseau.setPosition(
            x + Math.sin(tour) * rayon + file * file * 280,
            melange(y, Math.min(y, 260), part) - (1 - Math.cos(tour)) * rayon * 0.6 - file * 30
        );
        oiseau.setRotation(boucle < 1 ? -tour * intensite() : -0.2);
        oiseau.setScale(depart.sx, depart.sy).setFlipY(false);
    };
}
