/** Ouvre le jeu compilé dans un navigateur et avance son horloge image par image. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { MONDES, NIVEAUX } from '../../src/legacy/niveaux.js';
import { jouerSansChoc } from './robot.mjs';

export const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 4187;

/** Garde le jeu sous la main, et le dessine en pleine résolution même sans carte graphique. */
function preparerPage() {
    let phaser;
    Object.defineProperty(window, 'Phaser', {
        configurable: true,
        get: () => phaser,
        set(valeur) {
            phaser = valeur;
            valeur.Game = new Proxy(valeur.Game, {
                construct: (cible, arguments_) =>
                    (window.__jeu = Reflect.construct(cible, arguments_)),
            });
        },
    });
    const lire = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function (nom) {
        return nom === 0x9246 ? 'studio' : lire.call(this, nom);
    };
    localStorage.setItem(
        'legacy-progression',
        JSON.stringify({ vue: true, tuto: true, gagnes: window.__gagnes, passees: [], notes: {} })
    );
}

export async function ouvrirStudio() {
    const serveur = await preview({ root: racine, preview: { port: PORT, host: '127.0.0.1' } });
    const navigateur = await chromium.launch({
        executablePath: process.env.CHROME_PATH || undefined,
    });
    return {
        navigateur,
        fermer: async () => {
            await navigateur.close();
            await new Promise((fini) => serveur.httpServer.close(fini));
        },
        /** Un téléphone 9:16, la forme exacte du monde du jeu. */
        async telephone(locale, densite) {
            const contexte = await navigateur.newContext({
                viewport: { width: 360, height: 640 },
                deviceScaleFactor: densite,
                isMobile: true,
                hasTouch: true,
                locale,
                serviceWorkers: 'block',
            });
            const page = await contexte.newPage();
            const gagnes = NIVEAUX.slice(0, -1).map(({ id }) => id);
            await page.addInitScript((liste) => (window.__gagnes = liste), gagnes);
            await page.addInitScript(preparerPage);
            await page.goto(`http://127.0.0.1:${PORT}/`);
            await page.waitForFunction(() => window.__jeu?.scene.getScene('GameScene')?.state);
            return creerTournage(page);
        },
    };
}

function creerTournage(page) {
    return {
        page,
        /** À lancer dès l'ouverture : le menu baisse la résolution sur une machine lente. */
        async aventure() {
            await page.evaluate(() => {
                window.__jeu.scene.getScene('GameScene').launchAdventure();
            });
            await page.waitForSelector('#legacy-fenetre');
            await page.evaluate(() => {
                const jeu = window.__jeu;
                const scene = jeu.scene.getScene('LegacyScene');
                jeu.loop.sleep();
                let temps = performance.now();
                window.__avancer = (pas, appuis = []) => {
                    for (let i = 0; i < pas; i++) {
                        if (appuis[i]) Object.assign(scene.commandes, appuis[i]);
                        temps += 1000 / 60;
                        jeu.step(temps, 1000 / 60);
                    }
                };
                window.__scene = scene;
            });
        },
        /** Scène `plan` d'un film. */
        film: (plan, nom = 'ouverture') =>
            page.evaluate(
                ([depart, film]) => {
                    window.__scene.interrompre();
                    window.__scene.lancerFilm(film, () => {}, depart);
                },
                [plan, nom]
            ),
        /** Prépare une épreuve et rend sa suite d'appuis. */
        async epreuve(id, pas) {
            const index = NIVEAUX.findIndex((niveau) => niveau.id === id);
            await page.evaluate((numero) => {
                window.__scene.interrompre();
                window.__scene.jouer(numero);
            }, index);
            return jouerSansChoc(id, pas);
        },
        avancer: (pas, appuis) => page.evaluate(([n, a]) => window.__avancer(n, a), [pas, appuis]),
        /** Avance, puis rend l'image du jeu seul (sans les boutons HTML). */
        image: (pas, appuis, type = 'image/png') =>
            page.evaluate(
                ([n, a, type]) => {
                    window.__avancer(n, a);
                    return window.__jeu.canvas.toDataURL(type, 0.92).split(',')[1];
                },
                [pas, appuis, type]
            ),
        /** Dessins des douze personnages, tels que le jeu les fabrique. */
        personnages: () =>
            page.evaluate(
                (noms) =>
                    noms.map((nom) => {
                        const source = window.__scene.textures.get(`lg-${nom}`).getSourceImage();
                        const toile = document.createElement('canvas');
                        toile.width = source.width;
                        toile.height = source.height;
                        toile.getContext('2d').drawImage(source, 0, 0);
                        return { nom, largeur: source.width, image: toile.toDataURL() };
                    }),
                [...Object.keys(MONDES), 'silence', 'regard']
            ),
    };
}
