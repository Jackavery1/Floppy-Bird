/** Le mode aventure : cinématiques, choix du monde, épreuves. Chargé à la demande depuis le menu. */
import Phaser from 'phaser';
import { duckMusic, endMusic, playMusic, playSound, resumeAudio } from '../audio.js';
import { GAME_CONFIG, SOUND } from '../config.js';
import { hapticLight, hapticMedium } from '../haptics.js';
import { t } from '../i18n.js';
import { applyRenderScale } from '../renderScale.js';
import { announceAccessibility } from '../ui/a11y/uiDomAccessibilityControls.js';
import { CINEMATIQUES, jouerCinematique } from './cinematiques.js';
import { creerCommandes, element, ouvrirFenetre } from './commandes.js';
import { creerDecor } from './decors.js';
import { avancer, creerPartie } from './logique.js';
import { estOuvert, MONDES, NIVEAUX } from './niveaux.js';
import { lireProgression, marquerGagne, marquerIntroVue } from './progression.js';
import { creerTexturesLegacy } from './textures.js';
import { VOLS } from './vols.js';
import { creerVue } from './vue.js';

const PAS_MS = 1000 / 60;
/** Après un gel de l'onglet, on ne rattrape pas plus que ce temps. */
const RATTRAPAGE_MS = 120;
const DECOMPTE_MS = 2400;
const AVANT_BILAN_MS = 1100;
const VITESSE_FLECHES = 6;

const SONS = {
    appui: SOUND.JUMP,
    note: SOUND.SCORE,
    riff: SOUND.RIFF,
    blessure: SOUND.GROUND,
    perdu: SOUND.GAME_OVER,
    rayon: SOUND.ALERT,
    onde: SOUND.WAVE,
    disques: SOUND.WAVE,
    tir: SOUND.RIFF,
};

export class LegacyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LegacyScene' });
    }

    /** @param {{ difficulte: string, onQuitter: () => void }} options */
    init({ difficulte, onQuitter }) {
        this.difficulte = difficulte;
        this.onQuitter = onQuitter;
        /** @type {'attente' | 'film' | 'jeu' | 'pause' | 'decompte' | 'bilan'} */
        this.mode = 'attente';
        this.film = null;
        this.partie = null;
        this.vue = null;
        this.index = 0;
        this.commandes = { appui: false, tenu: false, cible: 230 };
        this.reste = 0;
        this.minuteur = 0;
    }

    create() {
        applyRenderScale(this);
        creerTexturesLegacy(this);
        this.boutons = creerCommandes({
            onPause: () => this.mettreEnPause(),
            onPasser: () => this.film?.passer(),
        });
        this.ecouter();
        // La scène est retirée du jeu en sortant : Phaser annonce alors « destroy », pas « shutdown ».
        this.events.once('destroy', () => this.nettoyer());
        if (lireProgression().vue) this.choisir();
        else this.lancerFilm('ouverture', () => this.jouer(0));
    }

    ecouter() {
        const { input } = this;
        const viser = (pointeur) => {
            this.commandes.cible = pointeur.worldY;
        };
        input.on('pointerdown', (pointeur) => {
            viser(pointeur);
            this.appuyer();
        });
        input.on('pointermove', viser);
        for (const nom of ['pointerup', 'pointerupoutside', 'gameout'])
            input.on(nom, () => this.relacher());
        input.keyboard.on('keydown-SPACE', (event) => {
            if (!event.repeat) this.appuyer();
        });
        input.keyboard.on('keyup-SPACE', () => this.relacher());
        input.keyboard.on('keydown-ESC', (event) => {
            // Sinon le même appui refermerait aussitôt la fenêtre de pause.
            event.preventDefault();
            if (this.mode === 'film') this.film.passer();
            else this.mettreEnPause();
        });
        this.fleches = input.keyboard.addKeys('UP,DOWN');

        this.surDepart = () => this.mettreEnPause();
        this.surVisibilite = () => document.hidden && this.mettreEnPause();
        window.addEventListener('blur', this.surDepart);
        document.addEventListener('visibilitychange', this.surVisibilite);
    }

    nettoyer() {
        window.removeEventListener('blur', this.surDepart);
        document.removeEventListener('visibilitychange', this.surVisibilite);
        document.getElementById('legacy-fenetre')?.remove();
        this.boutons.detruire();
    }

    appuyer() {
        resumeAudio();
        if (this.mode === 'film') {
            this.film.suivant();
            return;
        }
        this.commandes.tenu = true;
        if (this.mode === 'jeu') this.commandes.appui = true;
    }

    relacher() {
        this.commandes.tenu = false;
    }

    lancerFilm(nom, suite) {
        this.viderEpreuve();
        this.mode = 'film';
        this.boutons.montrer('passer');
        if (nom === 'ouverture') playMusic('menu');
        this.film = jouerCinematique(this, CINEMATIQUES[nom], {
            onPlan: ({ legende }) => announceAccessibility(legende),
            onFin: () => {
                this.film = null;
                this.boutons.montrer(null);
                if (nom === 'ouverture') marquerIntroVue();
                suite();
            },
        });
    }

    viderEpreuve() {
        this.vue?.detruire();
        this.vue = null;
        this.partie = null;
        this.fond?.destroy();
        this.fond = null;
    }

    /** Choix de l'épreuve, un bouton par épreuve, rangées par monde. */
    choisir() {
        this.viderEpreuve();
        this.mode = 'attente';
        this.boutons.montrer(null);
        creerDecor(this, 'couchant');
        this.fond = this.add.image(GAME_CONFIG.centerX, GAME_CONFIG.centerY, 'lg-decor-couchant');
        playMusic('menu');
        const { gagnes, notes } = lireProgression();
        // Pendant le développement, tout est ouvert pour essayer chaque façon de voler.
        const libre = import.meta.env?.DEV === true;
        let fenetre = null;
        const liste = element(
            'ul',
            { className: 'legacy-mondes' },
            Object.entries(MONDES).map(([monde, { nom, role, lieu }]) => {
                const epreuves = NIVEAUX.map((niveau, index) => ({ niveau, index }))
                    .filter(({ niveau }) => niveau.monde === monde)
                    .map(({ niveau, index }) => {
                        const gagne = gagnes.includes(niveau.id);
                        const score = notes[niveau.id] ? ` ♪${notes[niveau.id]}` : '';
                        const bouton = element('button', {
                            type: 'button',
                            textContent: `${gagne ? '★ ' : ''}${niveau.titre}${score}`,
                            disabled: !libre && !estOuvert(index, gagnes),
                        });
                        bouton.addEventListener('click', () =>
                            fenetre.fermerPuis(() => this.jouer(index))()
                        );
                        return bouton;
                    });
                return element('li', {}, [
                    element('h3', { textContent: `${nom} · ${role}` }),
                    element('p', { textContent: lieu }),
                    ...epreuves,
                ]);
            })
        );
        fenetre = ouvrirFenetre({
            titre: 'LEGACY',
            contenu: [liste],
            actions: [
                { texte: t('Menu'), action: () => this.onQuitter() },
                {
                    texte: t('Revoir le film'),
                    action: () => this.lancerFilm('ouverture', () => this.choisir()),
                },
            ],
            onEchap: () => this.onQuitter(),
        });
        const ouverts = liste.querySelectorAll('button:not(:disabled)');
        const suivant = [...ouverts].find((noeud) => !noeud.textContent.startsWith('★'));
        /** @type {HTMLElement} */ (suivant ?? ouverts[0]).focus();
    }

    jouer(index) {
        this.viderEpreuve();
        this.index = index;
        const niveau = NIVEAUX[index];
        this.partie = creerPartie(niveau, this.difficulte);
        this.vue = creerVue(this, this.partie);
        this.vue.dessiner();
        this.commandes = { appui: false, tenu: false, cible: this.partie.oiseau.y };
        this.reste = 0;
        this.mode = 'jeu';
        this.boutons.montrer('pause');
        playMusic(/** @type {any} */ (niveau.musique), { restart: true });
        announceAccessibility(`${niveau.titre}. ${VOLS[niveau.vol].consigne}`);
    }

    mettreEnPause() {
        if (this.mode !== 'jeu' && this.mode !== 'decompte') return;
        this.retirerDecompte();
        this.mode = 'pause';
        this.relacher();
        duckMusic(true);
        ouvrirFenetre({
            titre: t('Pause'),
            contenu: [element('p', { textContent: VOLS[this.partie.niveau.vol].consigne })],
            actions: [
                { texte: t('Reprendre'), action: () => this.reprendre() },
                { texte: t('Recommencer'), action: () => this.jouer(this.index) },
                { texte: t('Choisir une épreuve'), action: () => this.choisir() },
            ],
            onEchap: () => this.reprendre(),
        });
    }

    reprendre() {
        duckMusic(false);
        this.mode = 'decompte';
        this.minuteur = DECOMPTE_MS;
        this.chiffre = this.add
            .text(GAME_CONFIG.centerX, GAME_CONFIG.centerY, '3', {
                fontFamily: '"Press Start 2P"',
                fontSize: '48px',
                color: '#fdd835',
                stroke: '#14091f',
                strokeThickness: 10,
            })
            .setOrigin(0.5)
            .setDepth(60);
    }

    retirerDecompte() {
        this.chiffre?.destroy();
        this.chiffre = null;
    }

    update(_temps, delta) {
        if (this.mode === 'film') this.film?.avancer(Math.min(delta, RATTRAPAGE_MS));
        else if (this.mode === 'jeu') this.avancerJeu(delta);
        else if (this.mode === 'decompte') {
            this.minuteur -= delta;
            if (this.minuteur > 0) {
                this.chiffre.setText(String(Math.ceil((this.minuteur / DECOMPTE_MS) * 3)));
                return;
            }
            this.retirerDecompte();
            this.mode = 'jeu';
        } else if (this.mode === 'bilan') {
            this.minuteur -= delta;
            if (this.minuteur <= 0) this.montrerBilan();
        }
    }

    avancerJeu(delta) {
        const { commandes, partie, vue } = this;
        this.reste += Math.min(delta, RATTRAPAGE_MS) / PAS_MS;
        while (this.reste >= 1 && !partie.fini) {
            this.reste--;
            if (this.fleches.UP.isDown) commandes.cible -= VITESSE_FLECHES;
            if (this.fleches.DOWN.isDown) commandes.cible += VITESSE_FLECHES;
            commandes.cible = Math.min(GAME_CONFIG.height, Math.max(0, commandes.cible));
            for (const nom of avancer(partie, commandes)) this.reagir(nom);
            commandes.appui = false;
        }
        vue.dessiner(this.reste);
        if (!partie.fini) return;
        this.mode = 'bilan';
        this.minuteur = AVANT_BILAN_MS;
        this.boutons.montrer(null);
        endMusic();
    }

    reagir(nom) {
        this.vue.reagir(nom);
        if (SONS[nom]) playSound(SONS[nom], 1);
        if (nom === 'appui') hapticLight();
        if (nom === 'blessure') hapticMedium();
    }

    montrerBilan() {
        this.mode = 'attente';
        const { fini, notesPrises, notes, niveau } = this.partie;
        const choisir = { texte: t('Choisir une épreuve'), action: () => this.choisir() };
        const rejouer = { texte: t('Rejouer'), action: () => this.jouer(this.index) };
        if (fini === 'perdu') {
            ouvrirFenetre({
                titre: t('Raté !'),
                contenu: [element('p', { textContent: VOLS[niveau.vol].consigne })],
                actions: [rejouer, choisir],
                onEchap: () => this.choisir(),
            });
            return;
        }
        const premiereFois = !lireProgression().gagnes.includes(niveau.id);
        marquerGagne(niveau.id, notesPrises);
        if (niveau.type === 'boss' && premiereFois) {
            this.lancerFilm('delivrance', () => this.choisir());
            return;
        }
        const suivant = NIVEAUX[this.index + 1];
        const suite =
            suivant?.monde === niveau.monde
                ? [{ texte: t('Épreuve suivante'), action: () => this.jouer(this.index + 1) }]
                : [];
        ouvrirFenetre({
            titre: t('Réussi !'),
            contenu: notes.length
                ? [
                      element('p', {
                          textContent: t('Notes attrapées : {prises} sur {total}', {
                              prises: notesPrises,
                              total: notes.length,
                          }),
                      }),
                  ]
                : [],
            actions: [...suite, choisir, rejouer],
            onEchap: () => this.choisir(),
        });
    }
}
