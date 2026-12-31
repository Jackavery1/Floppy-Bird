/** Le mode aventure : cinématiques, choix du monde, épreuves. Chargé à la demande depuis le menu. */
import Phaser from 'phaser';
import { duckMusic, endMusic, playNote, playMusic, playSound, resumeAudio } from '../audio.js';
import { isPhoneSideways } from '../autoPause.js';
import { GAME_CONFIG } from '../config.js';
import { cheats } from '../devMode.js';
import { hapticLight, hapticMedium } from '../haptics.js';
import { applyRenderScale } from '../renderScale.js';
import { markTutorialSeen } from '../tutorialStorage.js';
import { announceAccessibility } from '../ui/a11y/uiDomAccessibilityControls.js';
import { eclaircir, pisteDe, sonNormal } from './ambianceSonore.js';
import { bilanTournee, jouerDate, montrerBilan } from './bilans.js';
import { CINEMATIQUES, jouerCinematique } from './cinematiques.js';
import { choisirEpreuve, choisirMonde, creerSuites } from './choix.js';
import { creerCommandes, ouvrirPause } from './commandes.js';
import { prolongerDecor, rendreCoquille } from './coquille.js';
import { creerDecompte } from './decompte.js';
import { creerDecor } from './decors.js';
import { ecouter } from './ecoute.js';
import { filmsAvant } from './entrees.js';
import { attendLePremierGeste, bilanLibre, partirLibre } from './libre.js';
import { avancement, avancer, creerPartie } from './logique.js';
import { EPREUVES, NIVEAUX } from './niveaux.js';
import { lireProgression, marquerFilm, marquerIntroVue, marquerTuto } from './progression.js';
import { commencer } from './tournee.js';
import { SONS } from './sons.js';
import { creerTutoriel, ETAPES, suivreLecon } from './tutoriel.js';
import { creerTexturesLegacy } from './textures.js';
import { VOLS } from './vols.js';
import { creerVue } from './vue.js';
import { DUREE_FIN, GEL_MS } from './vueFin.js';

const PAS_MS = 1000 / 60;
/** Après un gel de l'onglet, on ne rattrape pas plus que ce temps. */
const RATTRAPAGE_MS = 120;
const VITESSE_FLECHES = 6;
const FOND = '#120818';

export class LegacyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LegacyScene' });
    }

    /** @param {{ difficulte: string, onDifficulte: (d: string) => void, onQuitter: (mode?: string) => void, libre?: string, hardcore?: boolean, ralenti?: number }} options */
    init({ difficulte, onDifficulte, onQuitter, libre, hardcore = false, ralenti = 1 }) {
        /** Personnage de la partie libre, ou rien dans l'histoire. */
        this.libre = libre ?? null;
        this.hardcore = hardcore;
        this.ralenti = ralenti;
        this.difficulte = difficulte;
        this.onDifficulte = onDifficulte;
        this.onQuitter = onQuitter;
        /** @type {'attente' | 'film' | 'jeu' | 'pause' | 'decompte' | 'bilan'} */
        this.mode = 'attente';
        this.film = null;
        this.partie = null;
        this.vue = null;
        /** @type {ReturnType<typeof commencer> | null} */
        this.tournee = null;
        this.index = 0;
        this.commandes = { appui: false, tenu: false, cible: 230 };
        this.reste = 0;
        this.minuteur = 0;
        this.gel = 0;
        /** @type {Record<string, number>} */
        this.echecs = {};
    }

    create() {
        applyRenderScale(this);
        // Ce que montrent les secousses au bord de l'image.
        this.cameras.main.setBackgroundColor(FOND);
        creerTexturesLegacy(this);
        this.boutons = creerCommandes({
            onPause: () => this.mettreEnPause(),
            onPasser: () => this.film?.passer(),
        });
        this.fleches = ecouter(this);
        // La scène est retirée du jeu en sortant : Phaser annonce alors « destroy », pas « shutdown ».
        this.events.once('destroy', () => this.nettoyer());
        if (this.libre) partirLibre(this);
        else this.repartir();
    }

    nettoyer() {
        sonNormal();
        rendreCoquille();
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
            onPlan: ({ legende, sansBande }) => {
                announceAccessibility(legende);
                // L'affiche d'un duel prend tout l'écran, et passe d'un simple appui.
                this.boutons.montrer(sansBande ? null : 'passer');
            },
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

    /** Bouton Retour du téléphone. Pendant un film, il rentre au menu : l'histoire n'est pas sautée. */
    reculer() {
        if (this.mode === 'film') {
            this.interrompre();
            this.onQuitter();
        } else this.mettreEnPause();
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
        this.tournee = null;
        this.viderEpreuve();
        this.mode = 'attente';
        this.boutons.montrer(null);
        creerDecor(this, 'couchant');
        prolongerDecor(this, 'couchant');
        this.fond = this.add.image(GAME_CONFIG.centerX, GAME_CONFIG.centerY, 'lg-decor-couchant');
        playMusic('menu');
        const suites = creerSuites(this);
        const progression = lireProgression();
        if (monde) choisirEpreuve(this, monde, progression, suites);
        else choisirMonde(this, progression, suites);
    }

    /** Là où en est l'aventure : le film d'ouverture, le premier vol ou le choix des mondes. */
    repartir() {
        this.interrompre();
        const { vue, tuto, aide } = lireProgression();
        // Cœurs infinis, au choix du joueur.
        this.aide = aide;
        if (!vue) this.lancerFilm('ouverture', () => (tuto ? this.entrer(0) : this.apprendre()));
        else if (!tuto) this.apprendre();
        else this.choisir();
    }

    /** Le premier vol, puis l'histoire commence. */
    apprendre() {
        this.index = 0;
        this.demarrer(creerTutoriel(this.difficulte));
        this.vue.dire(undefined, ETAPES[0]);
        announceAccessibility(`${this.partie.niveau.titre}. ${ETAPES[0]}`);
    }

    /** Les films d'une épreuve, puis l'épreuve. Rejouer passe directement par `jouer`. */
    entrer(index) {
        this.enchainer(filmsAvant(EPREUVES[index], lireProgression()), () => this.jouer(index));
    }

    enchainer([film, ...suivants], suite) {
        if (!film) {
            suite();
            return;
        }
        this.lancerFilm(film, () => {
            marquerFilm(film);
            this.enchainer(suivants, suite);
        });
    }

    jouer(index) {
        this.tournee = null;
        this.index = index;
        const niveau = EPREUVES[index];
        this.demarrer(creerPartie(niveau, this.difficulte));
        announceAccessibility(`${niveau.titre}. ${VOLS[this.partie.vol].consigne}`);
    }

    recommencer() {
        if (this.libre) partirLibre(this);
        else if (this.partie?.lecon) this.apprendre();
        else if (this.tournee) this.partirEnTournee();
        else this.jouer(this.index);
    }

    demarrer(partie) {
        this.viderEpreuve();
        this.partie = partie;
        this.vue = creerVue(this, this.partie);
        this.vue.dessiner();
        this.commandes = { appui: false, tenu: false, cible: this.partie.oiseau.y };
        this.reste = 0;
        this.gel = 0;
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
        ouvrirPause(this);
    }

    reprendre() {
        duckMusic(false);
        this.mode = 'decompte';
        this.decompte = creerDecompte(this);
    }

    retirerDecompte() {
        this.decompte?.retirer();
        this.decompte = null;
    }

    update(_temps, delta) {
        if (this.mode === 'film') {
            // Téléphone couché : le film attend qu'on puisse le voir.
            if (!isPhoneSideways()) this.film?.avancer(Math.min(delta, RATTRAPAGE_MS));
        } else if (this.mode === 'jeu') this.avancerJeu(delta);
        else if (this.mode === 'decompte') {
            if (!this.decompte.avancer(delta)) return;
            this.retirerDecompte();
            this.mode = 'jeu';
        } else if (this.mode === 'bilan') {
            this.minuteur += delta;
            this.vue.conclure(this.minuteur);
            if (this.minuteur >= this.dureeFin) this.montrerBilan();
        }
    }

    avancerJeu(delta) {
        const { commandes, partie, vue } = this;
        if (this.gel > 0) {
            this.gel -= delta;
            return;
        }
        if (attendLePremierGeste(this)) {
            vue.dessiner();
            return;
        }
        const allure = cheats.speed * (partie.infini ? this.ralenti : 1);
        this.reste += (Math.min(delta, RATTRAPAGE_MS) / PAS_MS) * allure;
        while (this.reste >= 1 && !partie.fini) {
            this.reste--;
            if (this.fleches.UP.isDown) commandes.cible -= VITESSE_FLECHES;
            if (this.fleches.DOWN.isDown) commandes.cible += VITESSE_FLECHES;
            commandes.cible = Math.min(GAME_CONFIG.height, Math.max(0, commandes.cible));
            if (cheats.hearts || (this.aide && !partie.infini))
                partie.coeurs = partie.coeursMax + 1;
            const evenements = avancer(partie, commandes);
            for (const nom of evenements) this.reagir(nom);
            if (partie.lecon) this.enseigner(suivreLecon(partie, evenements));
            commandes.appui = false;
        }
        vue.dessiner(this.reste);
        if (partie.temps % 15 === 0) eclaircir(partie.monde, avancement(partie), this.hauteur);
        if (!partie.fini) return;
        this.mode = 'bilan';
        this.minuteur = 0;
        this.dureeFin = DUREE_FIN[partie.fini === 'perdu' ? 'perdu' : partie.niveau.type];
        this.boutons.montrer(null);
        endMusic();
    }

    reagir(nom) {
        this.vue.reagir(nom);
        this.gel = GEL_MS[nom] ?? this.gel;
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
        lireProgression().gagnes.length ? this.choisir() : this.entrer(0);
    }

    montrerBilan() {
        this.mode = 'attente';
        if (this.partie.lecon) this.finirTutoriel();
        else if (this.libre) bilanLibre(this);
        else if (this.tournee) bilanTournee(this);
        else montrerBilan(this);
    }

    partirEnTournee() {
        this.tournee = commencer();
        jouerDate(this);
    }
}
