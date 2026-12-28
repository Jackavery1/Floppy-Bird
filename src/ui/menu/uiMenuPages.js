/**
 * Deux pages de menu. L'accueil : Maestro, l'aventure et la partie libre.
 * La page « Partie libre » (`endless`) : personnage, difficulté, départ et défi du jour.
 */
import { GAME_CONFIG } from '../../config.js';
import { DESIGN_TOKENS, hexVersPhaser, menuHomeTextStyle } from '../../designTokens.js';
import { t } from '../../i18n.js';
import { creerPersonnages } from '../../legacy/personnages.js';
import { setMenuPage } from '../../menuPage.js';
import { prefersReducedMotion, sceneTween } from '../../motion.js';
import { isModeOpen, isStoryStarted, storyStep } from '../../unlocks.js';
import { addCenteredText, DEPTH, FONT_SIZE_BODY } from '../shared/uiLayout.js';
import { buildMenuToggleButton } from './uiMenuPanel.js';

/** @param {any} scene @param {import('../../menuPage.js').MenuPage} next */
export function openMenuPage(scene, next) {
    if (next === 'endless' && !isModeOpen('endless')) return;
    setMenuPage(next);
    scene.showMenu();
}

const HOME_BTN_WIDTH = 228;
const HERO_SCALE = 3;
const HERO_SWAY = 0.035;

const COLORS = {
    adventure: ['boutonAventure', 'boutonAventureStroke', 'boutonAventureHover', 'contourAventure'],
    endless: ['boutonScores', 'boutonScoresStroke', 'boutonScoresHover', 'contourScores'],
};

export function buildPageButton(ui, elements, { colors, ...cfg }) {
    const [color, stroke, hoverColor, labelStroke] = COLORS[colors].map(
        (name) => DESIGN_TOKENS[name]
    );
    const { bg, label, subtitle, hit } = buildMenuToggleButton(ui.scene, elements, {
        cx: GAME_CONFIG.centerX,
        width: HOME_BTN_WIDTH,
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
          : t('Bats Larsen, le premier boss, pour ouvrir la partie libre');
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

/** Maestro, qui bat la mesure. */
function buildHero(scene, elements, layout) {
    creerPersonnages(scene);
    const hero = scene.add.image(GAME_CONFIG.centerX, layout.homeHero, 'lg-maestro');
    hero.setScale(HERO_SCALE).setDepth(DEPTH.MENU_PANEL);
    if (!prefersReducedMotion())
        sceneTween(scene, {
            targets: hero,
            rotation: { from: -HERO_SWAY, to: HERO_SWAY },
            duration: 620,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    elements.push(hero);
    return hero;
}

/** Boutons propres à chaque page. @returns {{ home: any[], endless: any[] }} */
export function buildMenuPages(ui, elements, layout) {
    const { scene } = ui;
    const step = storyStep();
    const home = buildPageButton(ui, elements, {
        cy: layout.adventureBtn,
        colors: 'adventure',
        labelText: isStoryStarted() ? t('AVENTURE') : t('COMMENCER'),
        subtitle: step && t('Suite : {lieu}', { lieu: step }),
        focusKey: 'menuAdventure',
        onToggle: () => scene.launchAdventure(),
    });
    home.push(...buildHomeHint(ui, elements, layout), buildHero(scene, elements, layout));
    if (isModeOpen('endless'))
        home.push(
            ...buildPageButton(ui, elements, {
                cy: layout.endlessBtn,
                colors: 'endless',
                labelText: t('PARTIE LIBRE'),
                focusKey: 'menuEndless',
                onToggle: () => openMenuPage(scene, 'endless'),
            })
        );
    const endless = buildPageButton(ui, elements, {
        cx: layout.backBtn.x,
        cy: layout.backBtn.y,
        width: layout.backBtn.width,
        colors: 'adventure',
        labelText: t('< RETOUR'),
        focusKey: 'menuBack',
        onToggle: () => openMenuPage(scene, 'home'),
    });
    return { home, endless };
}
