/** Affiche une partie du mode aventure : lit l'état de `logique.js`, ne le modifie jamais. */
import { GAME_CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { sceneCameraShake } from '../motion.js';
import { prolongerDecor, ranimerCoquille } from './coquille.js';
import { creerDecor } from './decors.js';
import { BOSS } from './boss.js';
import { avancement, LARGEUR_OBSTACLE, vitesseDe } from './logique.js';
import { ficheDe, NIVEAUX } from './niveaux.js';
import { SOL_Y, ventA, VOLS } from './vols.js';
import { creerVueAttaques } from './vueAttaques.js';
import { creerFin } from './vueFin.js';

const L = GAME_CONFIG.width;
const H = GAME_CONFIG.height;
const COUCHE = {
    decor: 0,
    ambiance: 5,
    obstacle: 10,
    sol: 12,
    note: 14,
    boss: 16,
    tir: 18,
    oiseau: 20,
    hud: 30,
    texte: 40,
};
/** Agrandissement des personnages, dessinés sur 28 pixels. */
const TAILLE = 1.25;
const CONSIGNE_PAS = 60 * 4;
/** Force du gris au départ : le monde reste reconnaissable. */
const ETEINT = 0.8;
const RELAIS_PAS = 60 * 2.5;
/** Au-dessus de cette hauteur, le héros est sous les compteurs. */
const HAUT_CACHE = 58;
const POLICE = '"Press Start 2P"';
/** Ce qui flotte dans l'air de chaque monde, en pixels par pas. */
const AMBIANCES = {
    hurlotte: { couleur: 0xffffff, nombre: 60, vx: -2.1, vy: 0.7 },
    escarbille: { couleur: 0xff9a3d, nombre: 26, vx: -0.9, vy: -0.8 },
    grondin: { couleur: 0xb8f3ff, nombre: 22, vx: -0.7, vy: -0.9 },
    boulonbat: { couleur: 0xffcf5a, nombre: 14, vx: -1.2, vy: 1.2 },
    accordillo: { couleur: 0xffe3b0, nombre: 24, vx: -3.4, vy: 0.1 },
    theremite: { couleur: 0xc9f26b, nombre: 16, vx: -0.6, vy: -0.3 },
    xylofaon: { couleur: 0xfff6cf, nombre: 18, vx: -0.8, vy: 0.4 },
    cornemouette: { couleur: 0xffffff, nombre: 20, vx: -4.2, vy: 0.2 },
    contrebasset: { couleur: 0xffe59a, nombre: 14, vx: -0.4, vy: 0.3 },
    metrognome: { couleur: 0xf0c052, nombre: 12, vx: -0.7, vy: -0.4 },
    silence: { couleur: 0x8f7bff, nombre: 30, vx: -1.6, vy: -0.5 },
};

const modulo = (valeur, max) => ((valeur % max) + max) % max;

/** @param {any} scene @param {ReturnType<typeof import('./logique.js').creerPartie>} etat */
export function creerVue(scene, etat) {
    const { niveau } = etat;
    const monde = niveau.decor ?? niveau.monde;
    const objets = [];
    const garder = (objet, couche) => {
        objets.push(objet);
        return objet.setDepth(couche);
    };
    const image = (cle, x, y, couche) => garder(scene.add.image(x, y, `lg-${cle}`), couche);
    const texte = (x, y, contenu, taille, couche = COUCHE.texte) =>
        garder(
            scene.add.text(x, y, contenu, {
                fontFamily: POLICE,
                fontSize: `${taille}px`,
                color: '#ffffff',
                stroke: '#14091f',
                strokeThickness: 5,
                align: 'center',
                lineSpacing: 6,
                wordWrap: { width: L - 30 },
            }),
            couche
        ).setOrigin(0.5);

    creerDecor(scene, monde);
    prolongerDecor(scene, monde, 1 - ETEINT);
    image(`decor-${monde}`, L / 2, H / 2, COUCHE.decor);
    const eteint = image(`decor-${monde}-gris`, L / 2, H / 2, COUCHE.decor + 1);
    // Le sol passe devant le pied des obstacles.
    const sols = [`decor-${monde}`, `decor-${monde}-gris`].map((cle, i) =>
        image(cle, L / 2, H / 2, COUCHE.sol + i / 10).setCrop(0, SOL_Y, L, H - SOL_Y)
    );
    const reperes = Array.from({ length: 7 }, (_, i) =>
        garder(
            scene.add.rectangle(0, SOL_Y + 12 + (i % 3) * 9, 16, 3, 0x000000, 0.28),
            COUCHE.sol + 1
        )
    );

    const ambiance = AMBIANCES[monde];
    const flocons = Array.from({ length: ambiance?.nombre ?? 0 }, (_, i) =>
        image('pixel', (i * 97) % L, (i * 61) % SOL_Y, COUCHE.ambiance)
            .setTint(ambiance.couleur)
            .setScale(0.5 + (i % 3) * 0.3)
            .setAlpha(0.8)
    );

    const obstacles = etat.obstacles.map((obstacle) => {
        const cle = `obstacle-${niveau.obstacle ?? monde}`;
        const haut = image(cle, 0, 0, COUCHE.obstacle).setOrigin(0, 1).setFlipY(true);
        const bas = image(cle, 0, 0, COUCHE.obstacle).setOrigin(0, 0);
        return { obstacle, haut, bas };
    });
    const notes = etat.notes.map((note) => ({ note, objet: image('note', 0, 0, COUCHE.note) }));

    const boss = etat.boss ? image(`boss-${etat.boss.id}`, 0, 0, COUCHE.boss) : null;
    const dessinerAttaques = creerVueAttaques(etat, {
        graphique: garder(scene.add.graphics(), COUCHE.tir),
        image: (cle) => image(cle, 0, 0, COUCHE.tir),
    });

    const dessinDe = (nom) => ficheDe(nom).dessin ?? nom;
    const oiseau = image(dessinDe(etat.monde), 0, 0, COUCHE.oiseau);
    oiseau.setScale(TAILLE);
    const eclats = Array.from({ length: 14 }, () => image('pixel', 0, 0, COUCHE.oiseau + 1));
    let eclat = null;
    let doigt = null;

    // Un voile sous les compteurs : ils restent lisibles devant les orgues dorées.
    const voile = garder(scene.add.rectangle(L / 2, 21, L, 50, 0x0b0710, 0.55), COUCHE.hud - 1);
    const coeurs = Array.from({ length: etat.coeursMax }, (_, i) =>
        // Cinq cœurs se serrent pour ne pas toucher la jauge.
        image('coeur', 16 + i * (etat.coeursMax > 4 ? 14 : 17), 20, COUCHE.hud)
    );
    const jauge = garder(scene.add.graphics(), COUCHE.hud);
    if (!etat.boss) image('note', L / 2 - 34, 34, COUCHE.hud).setScale(0.7);
    const compteur = etat.boss ? null : texte(L / 2, 34, '', 8, COUCHE.hud);
    const etiquette = etat.boss ? texte(L / 2, 38, niveau.titre, 10, COUCHE.hud) : compteur;
    if (etat.lecon) {
        // Un doigt qui appuie : le geste se comprend sans lire.
        doigt = image('doigt', L / 2, 360, COUCHE.texte).setScale(3);
    }
    const premiere = NIVEAUX.find((autre) => autre.monde === niveau.monde) === niveau;
    let messageJusqua = CONSIGNE_PAS;
    let instant = 0;
    const titre = texte(L / 2, 104, niveau.titre, 13);
    const consigne = texte(L / 2, 126, premiere ? VOLS[etat.vol].consigne : '', 9).setOrigin(
        0.5,
        0
    );

    /** @param {number} x @param {number} y @param {number} couleur */
    function eclater(x, y, couleur) {
        eclat = { x, y, debut: etat.temps };
        for (const point of eclats) point.setTint(couleur);
    }

    function dessinerOiseau(reste) {
        const { x, y, vy, dernierAppui } = etat.oiseau;
        oiseau.setPosition(x, etat.fini ? y : y + vy * reste * 0.9);
        oiseau.setAlpha(etat.invincible > 0 && etat.temps % 10 < 5 && !etat.fini ? 0.35 : 1);
        const depuis = etat.temps - dernierAppui;
        if (etat.monde === 'riffbec') {
            const aile = depuis < 5 ? 'haut' : depuis < 12 ? 'bas' : 'milieu';
            oiseau.setTexture(`lg-riffbec-${aile}`).setScale(TAILLE);
        } else {
            // Les autres s'étirent quand on appuie ; la cornemuse, elle, gonfle.
            const ressort = depuis < 14 ? Math.sin((depuis / 14) * Math.PI) * 0.22 : 0;
            const gonfle = (etat.oiseau.air ?? 0) * 0.011;
            oiseau.setTexture(`lg-${dessinDe(etat.monde)}`);
            oiseau.setScale(TAILLE - ressort * 0.6 + gonfle, TAILLE + ressort + gonfle);
        }
        oiseau.setFlipY(etat.vol === 'inverse' && etat.oiseau.sens < 0);
        if (etat.vol === 'rebond') oiseau.setRotation(etat.temps * 0.16);
        else oiseau.setRotation(Math.max(-0.45, Math.min(0.8, vy * 0.055)));
    }

    /** Une ouverture entre deux colonnes, ou un bloc qui tient au sol, au plafond ou en l'air. */
    function placer({ obstacle: { y, ecart }, haut, bas }, x) {
        const visible = x > -LARGEUR_OBSTACLE - 4 && x < L + 4;
        const [dessus, dessous] = [y - ecart / 2, y + ecart / 2];
        const auPlafond = niveau.blocs && dessus <= 0;
        haut.setVisible(visible && (!niveau.blocs || auPlafond));
        haut.setPosition(x, auPlafond ? dessous : dessus);
        bas.setVisible(visible && !auPlafond).setPosition(x, niveau.blocs ? dessus : dessous);
        if (niveau.blocs) bas.setCrop(0, 0, LARGEUR_OBSTACLE, ecart);
    }

    function dessinerJauge() {
        jauge.clear();
        const part = etat.boss ? etat.boss.pv / BOSS[etat.boss.id].pv : avancement(etat);
        const [x, y, l] = etat.boss ? [84, 18, 144] : [94, 17, 124];
        jauge.fillStyle(0x14091f, 1).fillRect(x - 2, y - 2, l + 4, 11);
        jauge.fillStyle(0x4a3f55, 1).fillRect(x, y, l, 7);
        jauge.fillStyle(etat.boss ? 0xff3d5e : 0xffd45a, 1).fillRect(x, y, Math.round(l * part), 7);
        // Tout en haut, le héros passe derrière les compteurs : ils s'effacent pour le laisser voir.
        const vu = etat.oiseau.y < HAUT_CACHE ? 0.35 : 1;
        for (const objet of [voile, jauge, etiquette]) objet?.setAlpha(vu);
        coeurs.forEach((coeur, i) => coeur.setAlpha((i < etat.coeurs ? 1 : 0.2) * vu));
        compteur?.setText(`${etat.notesPrises}/${etat.notes.length}`);
    }

    /** @param {number} [reste] fraction de pas écoulée, pour un défilement régulier à 120 Hz */
    function dessiner(reste = 0) {
        const part = avancement(etat);
        eteint.setAlpha((1 - part) * ETEINT);
        if (etat.temps % 15 === 0) ranimerCoquille(1 - (1 - part) * ETEINT);
        sols[1].setAlpha((1 - part) * ETEINT);
        const vitesse = vitesseDe(etat);
        const elan = etat.fini ? 0 : reste * vitesse;
        const distance = (etat.boss ? etat.temps * vitesse : etat.distance) + elan;
        reperes.forEach((repere, i) => repere.setX(modulo(i * 48 - distance, L + 48) - 24));
        obstacles.forEach((colonne) => placer(colonne, colonne.obstacle.x - distance));
        for (const { note, objet } of notes) {
            const x = note.x - distance;
            objet.setVisible(!note.prise && x > -20 && x < L + 20);
            objet.setPosition(x, note.y + 3 * Math.sin(etat.temps * 0.08 + note.x));
        }
        // Au temps du jeu, et non à chaque image : même neige à 60 et à 120 Hz.
        const pas = Math.max(0, etat.temps + reste - instant);
        instant = etat.temps + reste;
        for (const flocon of flocons) {
            const vent = etat.vol === 'blizzard' ? ventA(etat.temps) * 22 : 0;
            flocon.x = modulo(flocon.x + ambiance.vx * pas, L);
            flocon.y = modulo(flocon.y + (ambiance.vy + vent) * pas, SOL_Y);
        }
        if (boss) {
            const tremble = etat.boss.sonne > 0 ? 3 * Math.sin(etat.temps * 1.7) : 0;
            boss.setPosition(etat.boss.x + 8 + tremble, etat.boss.y);
            if (etat.boss.sonne > 30) boss.setTintFill(0xffffff);
            else boss.clearTint();
            boss.setScale(1 + 0.025 * Math.sin(etat.temps * 0.16));
        }
        if (doigt) {
            const presse = etat.temps % 44 < 12;
            doigt.setVisible(etat.lecon.etape === 0).setY(presse ? 366 : 356);
            doigt.setScale(presse ? 2.8 : 3);
        }
        dessinerAttaques();
        dessinerOiseau(reste);
        dessinerJauge();
        const reveil = Math.min(1, Math.max(0, (messageJusqua - etat.temps) / 30));
        titre.setAlpha(reveil);
        consigne.setAlpha(reveil);
        const age = eclat ? (etat.temps - eclat.debut) / 26 : 1;
        eclats.forEach((point, i) => {
            const angle = (i * Math.PI * 2) / eclats.length;
            point.setAlpha(age < 1 ? 1 - age : 0);
            if (age < 1)
                point.setPosition(
                    eclat.x + age * 46 * Math.cos(angle),
                    eclat.y + age * 46 * Math.sin(angle)
                );
        });
    }

    let finir = null;

    return {
        dessiner,
        /** @param {number} ms temps passé depuis la fin de l'épreuve */
        conclure(ms) {
            if (!finir) {
                titre.setText(t(etat.fini === 'gagne' ? 'Réussi !' : 'Raté !')).setAlpha(1);
                consigne.setAlpha(0);
            }
            finir ??= creerFin(etat, {
                oiseau,
                boss,
                image: (cle) => image(cle, 0, 0, COUCHE.oiseau + 1),
            });
            finir(ms);
        },
        /** Remplace le titre et la consigne ; elle reste affichée. */
        dire(grand, petit) {
            if (grand !== undefined) titre.setText(grand);
            if (petit !== undefined) consigne.setText(petit);
            messageJusqua = Infinity;
        },
        /** @param {string} nom événement rendu par `avancer` */
        reagir(nom) {
            const { x, y } = etat.oiseau;
            if (nom === 'blessure') {
                eclater(x, y, 0xff3d5e);
                sceneCameraShake(scene.cameras.main, 160, 0.012);
            } else if (nom === 'relais') {
                titre.setText(ficheDe(etat.monde).nom);
                consigne.setText(VOLS[etat.vol].consigne);
                messageJusqua = etat.temps + RELAIS_PAS;
            } else if (nom === 'soin') eclater(x, y, 0xff7d97);
            else if (nom === 'note') eclater(x + 10, y, 0xffd45a);
            else if (nom === 'riff') {
                eclater(etat.boss.x, etat.boss.y, 0xffd45a);
                sceneCameraShake(scene.cameras.main, 220, 0.014);
            }
        },
        detruire: () => objets.splice(0).forEach((objet) => objet.destroy()),
    };
}
