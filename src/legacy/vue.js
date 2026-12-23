/** Affiche une partie du mode aventure : lit l'état de `logique.js`, ne le modifie jamais. */
import { GAME_CONFIG } from '../config.js';
import { sceneCameraShake } from '../motion.js';
import { creerDecor } from './decors.js';
import { avancement, HAUTEUR_RAYON, LARGEUR_OBSTACLE, PV_BOSS, RAYON_ALERTE } from './logique.js';
import { NIVEAUX } from './niveaux.js';
import { SOL_Y, ventA, VOLS } from './vols.js';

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
const POLICE = '"Press Start 2P"';
/** Ce qui flotte dans l'air de chaque monde, en pixels par pas. */
const AMBIANCES = {
    hurlotte: { couleur: 0xffffff, nombre: 60, vx: -2.1, vy: 0.7 },
    escarbille: { couleur: 0xff9a3d, nombre: 26, vx: -0.9, vy: -0.8 },
    grondin: { couleur: 0xb8f3ff, nombre: 22, vx: -0.7, vy: -0.9 },
    boulonbat: { couleur: 0xffcf5a, nombre: 14, vx: -1.2, vy: 1.2 },
    accordillo: { couleur: 0xffe3b0, nombre: 24, vx: -3.4, vy: 0.1 },
    theremite: { couleur: 0xc9f26b, nombre: 16, vx: -0.6, vy: -0.3 },
};

const modulo = (valeur, max) => ((valeur % max) + max) % max;

/** @param {any} scene @param {ReturnType<typeof import('./logique.js').creerPartie>} etat */
export function creerVue(scene, etat) {
    const { niveau } = etat;
    const { monde } = niveau;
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
        const cle = `obstacle-${monde}`;
        const haut = image(cle, 0, 0, COUCHE.obstacle).setOrigin(0, 1).setFlipY(true);
        const bas = image(cle, 0, 0, COUCHE.obstacle).setOrigin(0, 0);
        return { obstacle, haut, bas };
    });
    const notes = etat.notes.map((note) => ({ note, objet: image('note', 0, 0, COUCHE.note) }));

    const boss = etat.boss ? image('larsen', 0, 0, COUCHE.boss) : null;
    const attaques = garder(scene.add.graphics(), COUCHE.tir);
    const projectiles = Array.from({ length: 6 }, () => image('vinyle', 0, 0, COUCHE.tir));

    const oiseau = image(monde === 'riffbec' ? 'riffbec-milieu' : monde, 0, 0, COUCHE.oiseau);
    oiseau.setScale(TAILLE);
    const eclats = Array.from({ length: 14 }, () => image('pixel', 0, 0, COUCHE.oiseau + 1));
    let eclat = null;

    const coeurs = Array.from({ length: etat.coeursMax }, (_, i) =>
        image('coeur', 18 + i * 17, 20, COUCHE.hud)
    );
    const jauge = garder(scene.add.graphics(), COUCHE.hud);
    if (!etat.boss) image('note', L / 2 - 34, 34, COUCHE.hud).setScale(0.7);
    const compteur = etat.boss ? null : texte(L / 2, 34, '', 8, COUCHE.hud);
    if (etat.boss) texte(L / 2, 38, niveau.titre, 10, COUCHE.hud);
    const premiere = NIVEAUX.find((autre) => autre.monde === monde) === niveau;
    const titre = texte(L / 2, 104, niveau.titre, 13);
    const consigne = texte(L / 2, 142, premiere ? VOLS[niveau.vol].consigne : '', 9);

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
        if (monde === 'riffbec') {
            const aile = depuis < 5 ? 'haut' : depuis < 12 ? 'bas' : 'milieu';
            oiseau.setTexture(`lg-riffbec-${aile}`);
        } else {
            // Les autres s'étirent quand on appuie.
            const ressort = depuis < 14 ? Math.sin((depuis / 14) * Math.PI) * 0.22 : 0;
            oiseau.setScale(TAILLE - ressort * 0.6, TAILLE + ressort);
        }
        if (niveau.vol === 'rebond') oiseau.setRotation(etat.temps * 0.16);
        else oiseau.setRotation(Math.max(-0.45, Math.min(0.8, vy * 0.055)));
    }

    function dessinerAttaques() {
        attaques.clear();
        let libre = 0;
        for (const tir of etat.tirs) {
            if (tir.type === 'rayon') {
                const y = tir.y - HAUTEUR_RAYON / 2;
                if (tir.age < RAYON_ALERTE) {
                    const force = 0.12 + 0.2 * ((tir.age % 16) / 16);
                    attaques.fillStyle(0xff3d5e, force).fillRect(0, y, L, HAUTEUR_RAYON);
                    attaques.fillStyle(0xff3d5e, 0.9).fillRect(0, y, L, 2);
                    attaques.fillRect(0, y + HAUTEUR_RAYON - 2, L, 2);
                } else {
                    attaques.fillStyle(0x6b5cff, 1).fillRect(0, y, L, HAUTEUR_RAYON);
                    attaques.fillStyle(0xefeaff, 1).fillRect(0, y + 9, L, HAUTEUR_RAYON - 18);
                }
            } else if (tir.type === 'onde') {
                for (let y = 0; y < SOL_Y; y += 8) {
                    if (Math.abs(y + 4 - tir.y) < tir.ecart / 2) continue;
                    const x = tir.x + 4 * Math.sin(y * 0.09 + etat.temps * 0.3);
                    attaques.fillStyle(0x6b5cff, 1).fillRect(x - 1, y, 14, 8);
                    attaques.fillStyle(0xefeaff, 1).fillRect(x + 3, y, 6, 8);
                }
            } else if (libre < projectiles.length) {
                const objet = projectiles[libre++];
                objet.setTexture(tir.type === 'note' ? 'lg-note' : 'lg-vinyle').setVisible(true);
                objet.setScale(tir.type === 'note' ? 1.7 + 0.2 * Math.sin(etat.temps * 0.2) : 1);
                objet.setPosition(tir.x, tir.y);
                objet.setRotation(tir.type === 'note' ? 0 : -etat.temps * 0.2);
            }
        }
        for (; libre < projectiles.length; libre++) projectiles[libre].setVisible(false);
    }

    function dessinerJauge() {
        jauge.clear();
        const part = etat.boss ? etat.boss.pv / PV_BOSS : avancement(etat);
        const [x, y, l] = etat.boss ? [84, 18, 144] : [94, 17, 124];
        jauge.fillStyle(0x14091f, 1).fillRect(x - 2, y - 2, l + 4, 11);
        jauge.fillStyle(0x4a3f55, 1).fillRect(x, y, l, 7);
        jauge.fillStyle(etat.boss ? 0xff3d5e : 0xffd45a, 1).fillRect(x, y, Math.round(l * part), 7);
        coeurs.forEach((coeur, i) => coeur.setAlpha(i < etat.coeurs ? 1 : 0.2));
        compteur?.setText(`${etat.notesPrises}/${etat.notes.length}`);
    }

    /** @param {number} [reste] fraction de pas écoulée, pour un défilement régulier à 120 Hz */
    function dessiner(reste = 0) {
        const part = avancement(etat);
        eteint.setAlpha(1 - part);
        sols[1].setAlpha(1 - part);
        const vitesse = etat.boss ? 2.4 : niveau.vitesse * etat.reglage.vitesse;
        const elan = etat.fini ? 0 : reste * vitesse;
        const distance = (etat.boss ? etat.temps * vitesse : etat.distance) + elan;
        reperes.forEach((repere, i) => repere.setX(modulo(i * 48 - distance, L + 48) - 24));
        for (const { obstacle, haut, bas } of obstacles) {
            const x = obstacle.x - distance;
            const visible = x > -LARGEUR_OBSTACLE - 4 && x < L + 4;
            haut.setVisible(visible).setPosition(x, obstacle.y - obstacle.ecart / 2);
            bas.setVisible(visible).setPosition(x, obstacle.y + obstacle.ecart / 2);
        }
        for (const { note, objet } of notes) {
            const x = note.x - distance;
            objet.setVisible(!note.prise && x > -20 && x < L + 20);
            objet.setPosition(x, note.y + 3 * Math.sin(etat.temps * 0.08 + note.x));
        }
        for (const flocon of flocons) {
            const vent = monde === 'hurlotte' ? ventA(etat.temps) * 22 : 0;
            flocon.x = modulo(flocon.x + ambiance.vx, L);
            flocon.y = modulo(flocon.y + ambiance.vy + vent, SOL_Y);
        }
        if (boss) {
            const tremble = etat.boss.sonne > 0 ? 3 * Math.sin(etat.temps * 1.7) : 0;
            boss.setPosition(etat.boss.x + 8 + tremble, etat.boss.y);
            if (etat.boss.sonne > 30) boss.setTintFill(0xffffff);
            else boss.clearTint();
            boss.setScale(1 + 0.025 * Math.sin(etat.temps * 0.16));
        }
        dessinerAttaques();
        dessinerOiseau(reste);
        dessinerJauge();
        const reveil = Math.min(1, Math.max(0, (CONSIGNE_PAS - etat.temps) / 30));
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

    return {
        dessiner,
        /** @param {string} nom événement rendu par `avancer` */
        reagir(nom) {
            const { x, y } = etat.oiseau;
            if (nom === 'blessure') {
                eclater(x, y, 0xff3d5e);
                sceneCameraShake(scene.cameras.main, 160, 0.012);
            } else if (nom === 'note') eclater(x + 10, y, 0xffd45a);
            else if (nom === 'riff') {
                eclater(etat.boss.x, etat.boss.y, 0xffd45a);
                sceneCameraShake(scene.cameras.main, 220, 0.014);
            }
        },
        detruire: () => objets.splice(0).forEach((objet) => objet.destroy()),
    };
}
