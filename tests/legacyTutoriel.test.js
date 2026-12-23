import { describe, expect, it } from 'vitest';
import { avancer, creerPartie, LARGEUR_OBSTACLE, NOTES_PAR_COEUR } from '../src/legacy/logique.js';
import { NIVEAUX } from '../src/legacy/niveaux.js';
import { creerTutoriel, ETAPES, suivreLecon } from '../src/legacy/tutoriel.js';

/** Joue le tutoriel ; `viser` donne la hauteur souhaitée. */
function jouer(etat, viser, limite = 60 * 90) {
    const messages = [];
    while (!etat.fini && etat.temps < limite) {
        const { y, vy } = etat.oiseau;
        const appui = etat.temps % 6 === 0 && vy >= -1 && y + vy * 3 > viser(etat);
        const { consigne, message } = suivreLecon(etat, avancer(etat, { appui }));
        for (const texte of [consigne, message]) if (texte) messages.push(texte);
    }
    return messages;
}

const bonneHauteur = ({ notes, obstacles, distance }) => {
    const devant = ({ x }) => x - distance + LARGEUR_OBSTACLE > 58 && x - distance < 330;
    const cible = obstacles.find(devant) ?? notes.find((n) => !n.prise && devant(n));
    return (cible?.y ?? 200) + 10;
};

describe('premier vol', () => {
    it('Riffbec attend en l’air tant qu’on n’appuie pas', () => {
        const etat = creerTutoriel('normal');
        for (let i = 0; i < 600; i++) suivreLecon(etat, avancer(etat));
        expect(etat.oiseau.y).toBe(230);
        expect([etat.fini, etat.lecon.etape]).toEqual([null, 0]);
    });

    it('se termine en apprenant les trois gestes', () => {
        for (const difficulte of ['easy', 'normal', 'hard']) {
            const etat = creerTutoriel(difficulte);
            const messages = jouer(etat, bonneHauteur);
            expect(etat.fini).toBe('gagne');
            expect(messages).toEqual(expect.arrayContaining([ETAPES[1], ETAPES[2]]));
            expect(messages.at(-1)).toContain('voler');
        }
    });

    it('un choc ne fait pas perdre : les piliers reviennent', () => {
        const etat = creerTutoriel('normal');
        const messages = jouer(etat, (e) => (e.lecon.etape === 2 ? 400 : bonneHauteur(e)), 60 * 60);
        expect(messages).toContain('Presque ! On recommence');
        expect(etat.fini).toBeNull();
        expect(etat.coeurs).toBe(etat.coeursMax);
    });
});

describe('notes', () => {
    it('la dixième note rend un cœur perdu, jamais plus que le maximum', () => {
        for (const perdus of [1, 0]) {
            const etat = creerPartie(NIVEAUX[0]);
            etat.coeurs -= perdus;
            etat.notesPrises = NOTES_PAR_COEUR - 1;
            etat.notes = [{ x: etat.oiseau.x + 2, y: etat.oiseau.y, prise: false }];
            const evenements = avancer(etat, {});
            expect(evenements.includes('soin')).toBe(perdus === 1);
            expect(etat.coeurs).toBe(etat.coeursMax);
        }
    });
});
