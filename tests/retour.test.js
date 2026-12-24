import { afterEach, describe, expect, it, vi } from 'vitest';
import { initRetour, reculer } from '../src/retour.js';
import { setMenuPage } from '../src/menuPage.js';

function monter({ etat = 'menu', ui = {}, aventure = false, fenetres = [] } = {}) {
    const ecoutes = {};
    const win = {
        document: { querySelectorAll: () => fenetres },
        Event: class {
            constructor(type) {
                this.type = type;
            }
        },
        KeyboardEvent: class {
            constructor(type, options) {
                Object.assign(this, options, { type });
            }
        },
        dispatchEvent: vi.fn(),
        addEventListener: (type, action) => (ecoutes[type] = action),
        history: { pushState: vi.fn(), back: vi.fn() },
    };
    win.parent = win;
    const scene = { state: etat, ui, returnToMenu: vi.fn(), reculer: vi.fn() };
    const game = { scene: { isActive: () => aventure, getScene: () => scene } };
    const touches = () => win.dispatchEvent.mock.calls.map(([e]) => `${e.type} ${e.keyCode}`);
    return { win, game, scene, ecoutes, touches };
}
const ECHAP = ['keydown 27', 'keyup 27'];

describe('bouton Retour', () => {
    afterEach(() => setMenuPage('home'));

    it("quitte à l'accueil seulement", () => {
        setMenuPage('home');
        const accueil = monter();
        expect(reculer(accueil.game, accueil.win)).toBe(false);
        expect(accueil.touches()).toEqual([]);

        const options = monter({ ui: { _optionsOpen: true } });
        expect(reculer(options.game, options.win)).toBe(true);
        expect(options.touches()).toEqual(ECHAP);

        setMenuPage('endless');
        const sansFin = monter();
        expect(reculer(sansFin.game, sansFin.win)).toBe(true);
        expect(sansFin.touches()).toEqual(ECHAP);
    });

    it('met la partie en pause et quitte la fin de partie vers le menu', () => {
        const partie = monter({ etat: 'playing' });
        expect(reculer(partie.game, partie.win)).toBe(true);
        expect(partie.touches()).toEqual(ECHAP);

        const fin = monter({ etat: 'gameover' });
        expect(reculer(fin.game, fin.win)).toBe(true);
        expect(fin.scene.returnToMenu).toHaveBeenCalledOnce();
    });

    it("referme la fenêtre du dessus, qui peut s'en charger elle-même", () => {
        const fenetre = (libre) => ({ dispatchEvent: vi.fn(() => libre), close: vi.fn() });
        const [dessous, dessus] = [fenetre(true), fenetre(true)];
        const jeu = monter({ fenetres: [dessous, dessus] });
        expect(reculer(jeu.game, jeu.win)).toBe(true);
        expect(dessus.close).toHaveBeenCalledOnce();
        expect(dessous.close).not.toHaveBeenCalled();

        const autonome = fenetre(false);
        const aventure = monter({ fenetres: [autonome], aventure: true });
        reculer(aventure.game, aventure.win);
        expect(autonome.close).not.toHaveBeenCalled();
        expect(aventure.scene.reculer).not.toHaveBeenCalled();

        const enVol = monter({ aventure: true });
        expect(reculer(enVol.game, enVol.win)).toBe(true);
        expect(enVol.scene.reculer).toHaveBeenCalledOnce();
    });

    it("dans le navigateur, garde une étape d'avance puis laisse partir", () => {
        const { win, game, scene, ecoutes } = monter({ etat: 'playing' });
        initRetour(game, win);
        ecoutes.pointerup();
        expect(win.history.pushState).toHaveBeenCalledTimes(1);
        ecoutes.popstate();
        expect(win.history.pushState).toHaveBeenCalledTimes(2);
        scene.state = 'menu';
        ecoutes.popstate();
        expect(win.history.back).toHaveBeenCalledOnce();
    });

    it("dans l'application Android, répond au téléphone sans toucher à l'historique", () => {
        const { win, game, ecoutes } = monter();
        win.MaestroAndroid = {};
        initRetour(game, win);
        expect(win.maestroRetour()).toBe(false);
        expect(ecoutes).toEqual({});
    });
});
