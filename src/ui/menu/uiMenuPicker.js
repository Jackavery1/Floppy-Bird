/** Le personnage de la partie libre : un aperçu, deux flèches, et la fenêtre qui les montre tous. */
import { scoresButtonLabel } from '../../device.js';
import { menuHomeTextStyle } from '../../designTokens.js';
import { t } from '../../i18n.js';
import { cleDe, creerPersonnages } from '../../legacy/personnages.js';
import { loadLastBirdSkin } from '../../metaStorage.js';
import {
    choisirPerso,
    estClassique,
    nomDe,
    persoChoisi,
    persosDisponibles,
    persoVoisin,
    recordDe,
} from '../../persos.js';
import { birdAnimKey, birdTextureKey } from '../../skins/index.js';
import { ensureBirdTexture } from '../../textures/index.js';
import { announceAccessibility } from '../a11y/uiDomAccessibilityControls.js';
import {
    addCenteredText,
    applyFittedLabel,
    DEPTH,
    FONT_SIZE_BODY,
    MIN_TOUCH,
} from '../shared/uiLayout.js';
import { GAME_CONFIG } from '../../config.js';
import { buildPageButton } from './uiMenuPages.js';

const NOM_MAX = 250;
const ECHELLE = 1.8;
const echec = () => announceAccessibility(t('Chargement impossible. Vérifie ta connexion.'));

/** Les fenêtres HTML ne se chargent que si on les ouvre. */
export async function ouvrirScores(ui, options = {}) {
    const { scene } = ui;
    try {
        const { ouvrirFenetreScores } = await import('../../fenetres/scores.js');
        ouvrirFenetreScores({
            scene,
            perso: persoChoisi(),
            difficulte: scene.difficulty,
            hardcore: scene.hardcoreMode,
            ...options,
        });
    } catch {
        echec();
    }
}

export async function ouvrirPersos(ui) {
    const { scene } = ui;
    try {
        const { ouvrirFenetrePersos } = await import('../../fenetres/persos.js');
        ouvrirFenetrePersos({ scene, onChoix: () => refreshPicker(ui) });
    } catch {
        echec();
    }
}

/** @param {any} ui @param {number} pas */
export function changerPerso(ui, pas) {
    const perso = persoVoisin(pas);
    choisirPerso(ui.scene, perso);
    refreshPicker(ui);
    announceAccessibility(t('Personnage : {nom}', { nom: nomDe(perso) }));
}

const styleNom = () => menuHomeTextStyle({ fontSize: FONT_SIZE_BODY, fontStyle: 'bold' });

/** @param {any} ui */
export function refreshPicker(ui) {
    if (!ui._persoSprite?.scene) return;
    const { scene } = ui;
    const perso = persoChoisi();
    const sprite = ui._persoSprite;
    sprite.stop?.();
    if (estClassique(perso)) {
        const look = perso === 'floppy' ? loadLastBirdSkin() : perso;
        ensureBirdTexture(scene, look);
        sprite.setTexture(birdTextureKey(look), 1);
        sprite.play?.({ key: birdAnimKey(look), repeat: -1 });
    } else sprite.setTexture(cleDe(perso));
    sprite.setScale(ECHELLE);
    const record = recordDe(perso, scene.difficulty, scene.hardcoreMode);
    const texte = record ? t('{nom} · record {n}', { nom: nomDe(perso), n: record }) : nomDe(perso);
    applyFittedLabel(scene, ui._persoNom, texte, styleNom(), NOM_MAX);
}

/** @returns {any[]} ce qui n'apparaît que sur la page « Partie libre » */
export function buildMenuPicker(ui, elements, layout) {
    const { scene } = ui;
    const { y, name, arrowX } = layout.picker;
    creerPersonnages(scene);
    ui._persoSprite = scene.add
        .sprite(GAME_CONFIG.centerX, y, 'lg-riffbec')
        .setDepth(DEPTH.MENU_PANEL);
    ui._persoNom = addCenteredText(
        scene,
        GAME_CONFIG.centerX,
        name,
        '',
        styleNom(),
        DEPTH.MENU_PANEL
    );
    elements.push(ui._persoSprite, ui._persoNom);
    const fleche = (pas, labelText, focusKey) =>
        buildPageButton(ui, elements, {
            cx: GAME_CONFIG.centerX + pas * arrowX,
            cy: y,
            width: MIN_TOUCH,
            colors: 'endless',
            labelText,
            focusKey,
            onToggle: () => changerPerso(ui, pas),
        });
    const seul = persosDisponibles().length < 2;
    const boutons = [
        ...(seul ? [] : [...fleche(-1, '<', 'menuPersoPrev'), ...fleche(1, '>', 'menuPersoNext')]),
        ...buildPageButton(ui, elements, {
            cy: layout.persosBtn,
            width: 170,
            colors: 'endless',
            labelText: t('PERSONNAGES'),
            focusKey: 'menuPersos',
            onToggle: () => ouvrirPersos(ui),
        }),
    ];
    refreshPicker(ui);
    return [ui._persoSprite, ui._persoNom, ...boutons];
}

/** @returns {any[]} */
export function buildScoresButton(ui, elements, layout) {
    const [bg, label, hit] = buildPageButton(ui, elements, {
        cx: layout.scoresBtn,
        cy: layout.menuRow,
        width: layout.menuBtnW,
        colors: 'endless',
        labelText: scoresButtonLabel(false),
        focusKey: 'menuScores',
        onToggle: () => ouvrirScores(ui),
    });
    Object.assign(ui, { _scoresBtnBg: bg, _scoresBtnLabel: label, _scoresBtnHit: hit });
    return [bg, label, hit];
}
