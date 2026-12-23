import { t } from '../../i18n.js';
import { GAME_CONFIG } from '../../config.js';
import { DESIGN_TOKENS, menuTextStyle } from '../../designTokens.js';
import { bestScoreLabel } from '../../scoreLabels.js';
import {
    addCenteredText,
    addFittedCenteredText,
    DEPTH,
    FONT_SIZE_BADGE,
    FONT_SIZE_CHROME,
    FONT_SIZE_DISPLAY,
    FONT_SIZE_EMPHASIS,
    FONT_SIZE_HINT,
    GAME_OVER_TEXT_MAX_WIDTH,
} from '../shared/uiLayout.js';

/**
 * Bloc score et libellés record / daily / skin spécial.
 * @param {import('phaser').Scene} scene
 * @param {number} cx
 * @param {(offset: number) => number} y
 * @param {import('../core/ui.js').UI} ui
 * @param {{
 *   finalScore: number,
 *   fadeIn: boolean,
 *   isNewRecord: boolean,
 *   hardcoreMode: boolean,
 *   dailyGoal: number,
 *   activeSkinId: string,
 *   isDaily: boolean,
 *   special: boolean,
 *   activeSkin: ReturnType<typeof getSkin>,
 * }} opts
 */
export function buildGameOverSummaryScore(scene, cx, y, ui, opts) {
    const {
        finalScore,
        fadeIn,
        isNewRecord,
        hardcoreMode,
        dailyGoal,
        isDaily,
        special,
        activeSkin,
    } = opts;
    const elements = [];

    elements.push(
        addCenteredText(
            scene,
            cx,
            y(94),
            t('POINTS'),
            menuTextStyle({ fontSize: FONT_SIZE_BADGE, fill: DESIGN_TOKENS.texteMenu }),
            DEPTH.MENU_RAISED
        )
    );

    const scoreText = addCenteredText(
        scene,
        cx,
        y(113),
        fadeIn ? '0' : String(finalScore),
        menuTextStyle({
            fontSize: FONT_SIZE_DISPLAY,
            fill: isNewRecord ? DESIGN_TOKENS.accentTitre : DESIGN_TOKENS.texteMenu,
            fontStyle: 'bold',
        }),
        DEPTH.MENU_RAISED
    );
    elements.push(scoreText);

    elements.push(
        addFittedCenteredText(
            scene,
            cx,
            y(134),
            isDaily
                ? t('OBJECTIF DU JOUR · hors classement')
                : special
                  ? t(
                        hardcoreMode
                            ? 'MEILLEUR HARDCORE · {skin} ({difficulty})'
                            : 'MEILLEUR · {skin} ({difficulty})',
                        {
                            skin: activeSkin.label,
                            difficulty: GAME_CONFIG.difficultyLabels[ui._currentDifficulty] ?? '',
                        }
                    )
                  : bestScoreLabel(ui._currentDifficulty, hardcoreMode),
            menuTextStyle({ fontSize: FONT_SIZE_HINT, fill: DESIGN_TOKENS.accentTitre }),
            DEPTH.MENU_RAISED,
            GAME_OVER_TEXT_MAX_WIDTH
        )
    );

    elements.push(
        addCenteredText(
            scene,
            cx,
            y(150),
            isDaily
                ? finalScore >= dailyGoal
                    ? t('✓ RÉUSSI')
                    : t('✗ RATÉ')
                : String(ui.highScore),
            menuTextStyle({
                fontSize: isDaily ? FONT_SIZE_CHROME : FONT_SIZE_EMPHASIS,
                fill: isDaily
                    ? finalScore >= dailyGoal
                        ? DESIGN_TOKENS.bannerSuccess
                        : DESIGN_TOKENS.badgeHardcore
                    : DESIGN_TOKENS.accentTitre,
                fontStyle: 'bold',
            }),
            DEPTH.MENU_RAISED
        )
    );

    return { elements, scoreText };
}
