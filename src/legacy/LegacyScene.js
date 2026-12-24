/** Le mode aventure : cinématiques, choix du monde, épreuves. Chargé à la demande depuis le menu. */
import Phaser from 'phaser';
import { duckMusic, endMusic, playNote, playMusic, playSound, resumeAudio } from '../audio.js';
import { isPhoneSideways } from '../autoPause.js';
import { GAME_CONFIG } from '../config.js';
import { cheats } from '../devMode.js';
import { hapticLight, hapticMedium } from '../haptics.js';
import { t } from '../i18n.js';
import { applyRenderScale } from '../renderScale.js';
import { markTutorialSeen } from '../tutorialStorage.js';
import { announceAccessibility } from '../ui/a11y/uiDomAccessibilityControls.js';
import { eclaircir, pisteDe, sonNormal } from './ambianceSonore.js';
import { CINEMATIQUES, jouerCinematique } from './cinematiques.js';
import { choisirEpreuve, choisirMonde } from './choix.js';
import { creerCommandes, element, ouvrirFenetre } from './commandes.js';
import { creerDecor } from './decors.js';
import { avancement, avancer, creerPartie } from './logique.js';
import { NIVEAUX } from './niveaux.js';
import { ANNONCES, bravo, encouragement } from './paroles.js';
import {
    lireProgression,
    marquerGagne,
    marquerIntroVue,
    marquerPassee,
    marquerTuto,
} from './progression.js';
import { SONS } from './sons.js';
import { creerTutoriel, ETAPES, suivreLecon } from './tutoriel.js';
import { creerTexturesLegacy } from './textures.js';
import { VOLS } from './vols.js';
import { creerVue } from './vue.js';

const PAS_MS = 1000 / 60;
/** Après un gel de l'onglet, on ne rattrape pas plus que ce temps. */
const RATTRAPAGE_MS = 120;
const DECOMPTE_MS = 2400;
const AVANT_BILAN_MS = 1100;
const VITESSE_FLECHES = 6;
/** Personne ne reste bloqué par une façon de voler qui ne lui convient pas. */
const ECHECS_AVANT_PASSE = 4;

export class LegacyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LegacyScene' });
    }

    /** @param {{ difficulte: string, onDifficulte: (d: string) => void, onQuitter: (mode?: string) => void }} options */
    init({ difficulte, onDifficulte, onQuitter }) {
        this.difficulte = difficulte;
        this.onDifficulte = onDifficulte;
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
        /** @type {Record<string, number>} */
        this.echecs = {};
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
        const { vue, tuto } = lireProgression();
        if (!vue) this.lancerFilm('ouverture', () => this.apprendre());
        else if (!tuto) this.apprendre();
        else this.choisir();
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
    }

    nettoyer() {
        sonNormal();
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

    /** @param {string} nom @param {() => void} suite @param {number} [depart] première scène lue */
    lancerFilm(nom, suite, depart = 0) {
        this.viderEpreuve();
        this.mode = 'film';
        this.boutons.montrer('passer');
        if (nom === 'ouverture') playMusic('menu');
        this.film = jouerCinematique(this, CINEMATIQUES[nom].slice(depart), {
            onPlan: ({ legende }) => announceAccessibility(legende),
            onFin: () => {
                this.film = null;
                this.boutons.montrer(null);
                if (nom === 'ouverture') marquerIntroVue();
                suite();
            },
        });
    }

    /** Arrête ce qui est en cours, sans rien enregistrer (mode développeur). */
    interrompre() {
        this.film?.arreter();
        this.film = null;
        this.retirerDecompte();
        document.getElementById('legacy-fenetre')?.remove();
        this.viderEpreuve();
        this.mode = 'attente';
        this.boutons.montrer(null);
    }

    /** @param {'gagne' | 'perdu'} issue */
    finir(issue) {
        if (this.mode === 'jeu') this.partie.fini = issue;
    }

    viderEpreuve() {
        sonNormal();
        this.vue?.detruire();
        this.vue = null;
        this.partie = null;
        this.fond?.destroy();
        this.fond = null;
    }

    /** @param {string} [monde] ouvre directement ce monde */
    choisir(monde) {
        this.viderEpreuve();
        this.mode = 'attente';
        this.boutons.montrer(null);
        creerDecor(this, 'couchant');
        this.fond = this.add.image(GAME_CONFIG.centerX, GAME_CONFIG.centerY, 'lg-decor-couchant');
        playMusic('menu');
        const suites = {
            jouer: (index) => this.jouer(index),
            revoir: (film) => this.lancerFilm(film, () => this.choisir()),
            apprendre: () => this.apprendre(),
            regler: (difficulte) => {
                this.difficulte = difficulte;
                this.onDifficulte(difficulte);
                this.choisir();
            },
            difficulte: this.difficulte,
            quitter: () => this.onQuitter(),
        };
        const progression = lireProgression();
        if (monde) choisirEpreuve(this, monde, progression, suites);
        else choisirMonde(this, progression, suites);
    }

    /** Le premier vol, puis l'histoire commence. */
    apprendre() {
        this.index = 0;
        this.demarrer(creerTutoriel(this.difficulte));
        this.vue.dire(undefined, ETAPES[0]);
        announceAccessibility(`${this.partie.niveau.titre}. ${ETAPES[0]}`);
    }

    jouer(index) {
        this.index = index;
        const niveau = NIVEAUX[index];
        this.demarrer(creerPartie(niveau, this.difficulte));
        announceAccessibility(`${niveau.titre}. ${VOLS[this.partie.vol].consigne}`);
    }

    recommencer() {
        if (this.partie?.lecon) this.apprendre();
        else this.jouer(this.index);
    }

    demarrer(partie) {
        this.viderEpreuve();
        this.partie = partie;
        this.vue = creerVue(this, this.partie);
        this.vue.dessiner();
        this.commandes = { appui: false, tenu: false, cible: this.partie.oiseau.y };
        this.reste = 0;
        this.mode = 'jeu';
        this.boutons.montrer('pause');
        const { piste, hauteur } = pisteDe(partie.niveau);
        this.hauteur = hauteur;
        eclaircir(partie.monde, avancement(partie), hauteur);
        playMusic(piste, { restart: true });
    }

    mettreEnPause() {
        if (this.mode !== 'jeu' && this.mode !== 'decompte') return;
        this.retirerDecompte();
        this.mode = 'pause';
        this.relacher();
        duckMusic(true);
        const { lecon, vol } = this.partie;
        const consigne = lecon ? ETAPES[Math.min(lecon.etape, 2)] : VOLS[vol].consigne;
        ouvrirFenetre({
            titre: t('Pause'),
            contenu: [element('p', { textContent: consigne })],
            actions: [
                { texte: t('Reprendre'), action: () => this.reprendre() },
                { texte: t('Recommencer'), action: () => this.recommencer() },
                lecon
                    ? { texte: t('Passer le tutoriel'), action: () => this.finirTutoriel() }
                    : { texte: t('Choisir une épreuve'), action: () => this.choisir() },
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
        if (this.mode === 'film') {
            // Téléphone couché : le film attend qu'on puisse le voir.
            if (!isPhoneSideways()) this.film?.avancer(Math.min(delta, RATTRAPAGE_MS));
        } else if (this.mode === 'jeu') this.avancerJeu(delta);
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
        this.reste += (Math.min(delta, RATTRAPAGE_MS) / PAS_MS) * cheats.speed;
        while (this.reste >= 1 && !partie.fini) {
            this.reste--;
            if (this.fleches.UP.isDown) commandes.cible -= VITESSE_FLECHES;
            if (this.fleches.DOWN.isDown) commandes.cible += VITESSE_FLECHES;
            commandes.cible = Math.min(GAME_CONFIG.height, Math.max(0, commandes.cible));
            if (cheats.hearts) partie.coeurs = partie.coeursMax + 1;
            const evenements = avancer(partie, commandes);
            for (const nom of evenements) this.reagir(nom);
            if (partie.lecon) this.enseigner(suivreLecon(partie, evenements));
            commandes.appui = false;
        }
        vue.dessiner(this.reste);
        if (partie.temps % 15 === 0) eclaircir(partie.monde, avancement(partie), this.hauteur);
        if (!partie.fini) return;
        this.mode = 'bilan';
        this.minuteur = AVANT_BILAN_MS;
        this.boutons.montrer(null);
        endMusic();
    }

    reagir(nom) {
        this.vue.reagir(nom);
        if (nom === 'note' || nom === 'riff')
            playNote(this.partie.monde, this.partie.notesPrises - 1, this.hauteur);
        if (SONS[nom]) playSound(SONS[nom], 1);
        if (nom === 'appui') hapticLight();
        if (nom === 'blessure') hapticMedium();
    }

    /** Monde de l'épreuve suivante, ou rien après la dernière. */
    get mondeSuivant() {
        const suivant = NIVEAUX[this.index + 1];
        return suivant?.relais ? 'final' : suivant?.monde;
    }

    enseigner({ consigne, message }) {
        if (consigne === undefined && message === undefined) return;
        this.vue.dire(message ?? '', consigne);
        announceAccessibility(consigne ?? message);
    }

    finirTutoriel() {
        marquerTuto();
        markTutorialSeen();
        // Refait par curiosité : retour au choix des mondes.
        if (lireProgression().gagnes.length) this.choisir();
        else this.jouer(0);
    }

    montrerBilan() {
        this.mode = 'attente';
        if (this.partie.lecon) {
            this.finirTutoriel();
            return;
        }
        const { fini, notesPrises, notes, niveau } = this.partie;
        const monde = niveau.relais ? 'final' : niveau.monde;
        const choisir = { texte: t('Choisir une épreuve'), action: () => this.choisir(monde) };
        const rejouer = { texte: t('Rejouer'), action: () => this.jouer(this.index) };
        if (fini === 'perdu') {
            this.montrerEchec(niveau, [rejouer, choisir]);
            return;
        }
        const premiereFois = !lireProgression().gagnes.includes(niveau.id);
        marquerGagne(niveau.id, notes.length ? notesPrises : 0);
        if (niveau.type === 'boss' && premiereFois) {
            this.lancerFilm(niveau.relais ? 'final' : niveau.id, () => this.poursuivre(niveau.id));
            return;
        }
        const suite =
            this.mondeSuivant === monde
                ? [{ texte: t('Épreuve suivante'), action: () => this.jouer(this.index + 1) }]
                : [];
        const bilan = t('Notes attrapées : {prises} sur {total}', {
            prises: notesPrises,
            total: notes.length,
        });
        ouvrirFenetre({
            titre: t('Réussi !'),
            contenu: [
                element('p', { className: 'legacy-clin', textContent: bravo() }),
                ...(notes.length ? [element('p', { textContent: bilan })] : []),
            ],
            actions: [...suite, choisir, rejouer],
            onEchap: choisir.action,
        });
    }

    /** Vers le monde suivant, après avoir annoncé le mode que cette épreuve vient d'ouvrir. */
    poursuivre(id) {
        const suite = () => this.choisir(this.mondeSuivant);
        const texte = ANNONCES[id];
        if (!texte) {
            suite();
            return;
        }
        this.choisir();
        ouvrirFenetre({
            titre: t('Nouveau !'),
            contenu: [element('p', { textContent: texte })],
            actions: [
                { texte: t('Continuer l’histoire'), action: suite },
                { texte: t('Y aller maintenant'), action: () => this.onQuitter('endless') },
            ],
            onEchap: suite,
        });
    }

    montrerEchec({ id }, actions) {
        this.echecs[id] = (this.echecs[id] ?? 0) + 1;
        if (this.echecs[id] >= ECHECS_AVANT_PASSE && this.mondeSuivant) {
            const passer = () => {
                marquerPassee(id);
                this.poursuivre(id);
            };
            actions.push({ texte: t('Passer cette épreuve'), action: passer });
        }
        ouvrirFenetre({
            titre: t('Raté !'),
            contenu: [
                element('p', { className: 'legacy-clin', textContent: encouragement() }),
                element('p', { textContent: VOLS[this.partie.vol].consigne }),
            ],
            actions,
            onEchap: actions[1].action,
        });
    }
}
