/**
 * Deux pages de menu. L'accueil : l'aventure, puis les modes ouverts par l'histoire.
 * La page « Sans fin » : difficulté, défi du jour, scores et apparences.
 */
import { GAME_CONFIG } from '../../config.js';
import { DESIGN_TOKENS, hexVersPhaser, menuHomeTextStyle } from '../../designTokens.js';
import { HERO_LOOK, isBirdFound } from '../../hiddenBird.js';
import { t } from '../../i18n.js';
import { setMenuPage } from '../../menuPage.js';
import { loadLastBirdSkin } from '../../metaStorage.js';
import { prefersReducedMotion } from '../../motion.js';
import { birdAnimKey, birdTextureKey } from '../../skins/index.js';
import { ensureBirdTexture } from '../../textures/index.js';
import { applySelectedSkin } from '../../skins/skinSelection.js';
import { isModeOpen, isStoryStarted, storyStep } from '../../unlocks.js';
import { addCenteredText, DEPTH, FONT_SIZE_BODY } from '../shared/uiLayout.js';
import { buildMenuToggleButton } from './uiMenuPanel.js';

/** @param {any} scene @param {import('../../menuPage.js').MenuPage} next */
export function openMenuPage(scene, next) {
    if (next === 'endless' && !isModeOpen('endless')) return;
    setMenuPage(next);
    scene.showMenu();
}

/** Mode sans fin avec Riffbec, ou avec l'oiseau caché dans sa dernière apparence. */
export function openEndless(scene, withHiddenBird = false) {
    if (isBirdFound()) applySelectedSkin(scene, withHiddenBird ? loadLastBirdSkin() : HERO_LOOK);
    openMenuPage(scene, 'endless');
}

const HOME_BTN_WIDTH = 228;
const HERO_Y = 40;
const COLORS = {
    adventure: ['boutonAventure', 'boutonAventureStroke', 'boutonAventureHover', 'contourAventure'],
    endless: ['boutonScores', 'boutonScoresStroke', 'boutonScoresHover', 'contourScores'],
    bird: ['boutonSkins', 'boutonSkinsStroke', 'boutonSkinsHover', 'contourSkins'],
};

function buildPageButton(ui, elements, { cy, width = HOME_BTN_WIDTH, colors, ...cfg }) {
    const [color, stroke, hoverColor, labelStroke] = colors.map((name) => DESIGN_TOKENS[name]);
    const { bg, label, subtitle, hit } = buildMenuToggleButton(ui.scene, elements, {
        cx: GAME_CONFIG.centerX,
        cy,
        width,
        depth: DEPTH.MENU_BTN_BG,
        color: hexVersPhaser(color),
        stroke: hexVersPhaser(stroke),
        hoverColor: hexVersPhaser(hoverColor),
        labelStroke,
        rounded: true,
        activateOn: 'pointerup',
        ...cfg,
    });
    return [bg, label, ...(subtitle ? [subtitle] : []), hit];
}

function buildHomeHint(ui, elements, layout) {
    const text = !isStoryStarted()
        ? t('Appuie n’importe où pour commencer')
        : isModeOpen('endless')
          ? ''
          : t('Bats Larsen, le premier boss, pour ouvrir un nouveau mode');
    if (!text) return [];
    const style = menuHomeTextStyle({
        fontSize: FONT_SIZE_BODY,
        fill: DESIGN_TOKENS.texteHintMenu,
    });
    const hint = addCenteredText(
        ui.scene,
        GAME_CONFIG.centerX,
        layout.endlessBtn,
        text,
        { ...style, align: 'center', wordWrap: { width: 230 } },
        DEPTH.MENU_PANEL
    );
    elements.push(hint);
    return [hint];
}

function buildHero(scene, elements) {
    ensureBirdTexture(scene, HERO_LOOK);
    const hero = scene.add.sprite(GAME_CONFIG.centerX, HERO_Y, birdTextureKey(HERO_LOOK), 1);
    hero.setScale(2).setDepth(DEPTH.MENU_PANEL);
    if (!prefersReducedMotion()) hero.play?.({ key: birdAnimKey(HERO_LOOK), repeat: -1 });
    elements.push(hero);
    return hero;
}

/** Boutons propres à chaque page. @returns {{ home: any[], endless: any[] }} */
export function buildMenuPages(ui, elements, layout) {
    const { scene } = ui;
    const step = storyStep();
    const home = buildPageButton(ui, elements, {
        cy: layout.adventureBtn,
        colors: COLORS.adventure,
        labelText: isStoryStarted() ? t('AVENTURE') : t('COMMENCER'),
        subtitle: step && t('Suite : {lieu}', { lieu: step }),
        focusKey: 'menuAdventure',
        onToggle: () => scene.launchAdventure(),
    });
    home.push(...buildHomeHint(ui, elements, layout), buildHero(scene, elements));
    if (isModeOpen('endless')) {
        home.push(
            ...buildPageButton(ui, elements, {
                cy: layout.endlessBtn,
                colors: COLORS.endless,
                labelText: t('SANS FIN'),
                focusKey: 'menuEndless',
                onToggle: () => openEndless(scene),
            })
        );
        if (isBirdFound()) {
            home.push(
                ...buildPageButton(ui, elements, {
                    cy: layout.birdBtn,
                    colors: COLORS.bird,
                    labelText: 'FLOPPY',
                    focusKey: 'menuBird',
                    onToggle: () => openEndless(scene, true),
                })
            );
        }
    }
    const endless = buildPageButton(ui, elements, {
        cy: layout.backBtn,
        width: 150,
        colors: COLORS.adventure,
        labelText: t('< RETOUR'),
        focusKey: 'menuBack',
        onToggle: () => openMenuPage(scene, 'home'),
    });
    return { home, endless };
}
