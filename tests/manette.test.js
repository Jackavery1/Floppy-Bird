import { describe, expect, it, vi } from 'vitest';
import { initManette, lireManette, reagirManette } from '../src/manette.js';

const appuyer = (...boutons) => ({
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: boutons.includes(i) })),
    axes: [0, 0],
});
const RIEN = lireManette(appuyer());

function monter({ etat = 'menu', fenetre = null } = {}) {
    const doc = {
        documentElement: {
            classList: { contains: (nom) => etat === 'playing' && nom === 'partie-active' },
            dataset: { gameState: etat },
        },
        activeElement: null,
        body: {},
        getElementById: () => null,
        querySelector: () => fenetre,
        querySelectorAll: () => (fenetre ? [fenetre] : []),
    };
    const win = {
        document: doc,
        dispatchEvent: vi.fn(),
        KeyboardEvent: class {
            constructor(type, { keyCode }) {
                this.nom = `${type} ${keyCode}`;
            }
        },
        Event: class {},
    };
    return { win, doc, touches: () => win.dispatchEvent.mock.calls.map(([{ nom }]) => nom) };
}

describe('manette', () => {
    it('lit la croix et le bâton de la même façon', () => {
        expect(lireManette(appuyer(12)).haut).toBe(true);
        expect(lireManette({ buttons: [], axes: [0, -0.9] }).haut).toBe(true);
        expect(lireManette({ buttons: [], axes: [0.2, 0.2] })).toEqual(RIEN);
    });

    it('en vol, le bouton du bas tient lieu de barre d’espace, tenue comprise', () => {
        const { win, touches } = monter({ etat: 'playing' });
        const tenu = lireManette(appuyer(0));
        reagirManette(RIEN, tenu, win);
        reagirManette(tenu, tenu, win);
        expect(touches()).toEqual(['keydown 32']);
        reagirManette(tenu, RIEN, win);
        reagirManette(RIEN, lireManette(appuyer(9)), win);
        expect(touches()).toEqual(['keydown 32', 'keyup 32', 'keydown 27', 'keyup 27']);
    });

    it('dans une fenêtre, la croix passe d’un bouton à l’autre et le bouton du bas valide', () => {
        const boutons = [0, 1].map(() => ({
            click: vi.fn(),
            scrollIntoView: vi.fn(),
            focus: vi.fn(),
        }));
        const fenetre = {
            querySelectorAll: () => boutons,
            dispatchEvent: () => true,
            close: vi.fn(),
        };
        const { win, doc, touches } = monter({ etat: 'playing', fenetre });
        for (const bouton of boutons) bouton.focus = () => (doc.activeElement = bouton);
        reagirManette(RIEN, lireManette(appuyer(13)), win);
        reagirManette(RIEN, lireManette(appuyer(13)), win);
        expect(doc.activeElement).toBe(boutons[1]);
        reagirManette(RIEN, lireManette(appuyer(0)), win);
        expect(boutons[1].click).toHaveBeenCalledOnce();
        reagirManette(RIEN, lireManette(appuyer(1)), win);
        expect(fenetre.close).toHaveBeenCalledOnce();
        expect(touches()).toEqual([]);
    });

    it('ne lit rien tant qu’aucune manette n’est branchée', () => {
        const ecoutes = {};
        const images = [];
        let manettes = [null];
        const { win } = monter();
        win.navigator = { getGamepads: () => manettes };
        win.addEventListener = (type, action) => (ecoutes[type] = action);
        win.requestAnimationFrame = (action) => images.push(action);
        initManette(win);
        expect(images).toHaveLength(0);
        manettes = [appuyer()];
        ecoutes.gamepadconnected();
        ecoutes.gamepadconnected();
        expect(images).toHaveLength(1);
        manettes = [null];
        images[0]();
        expect(images).toHaveLength(1);
    });
});
