import { t } from '../../i18n.js';
import { getSkin } from '../../skins/index.js';
import { DESIGN_TOKENS, hexVersPhaser, menuTextStyle } from '../../designTokens.js';
import {
    addCenteredText,
    addFittedCenteredText,
    DEPTH,
    FONT_SIZE_BADGE,
    FONT_SIZE_HINT,
    FONT_SIZE_SMALL,
    GAME_OVER_TEXT_MAX_WIDTH,
} from '../shared/uiLayout.js';

function drawEntrySkinSwatch(scene, x, y, skinId, depth) {
    const color = getSkin(skinId).palette.body;
    const swatch = scene.add.rectangle(x, y, 7, 7, color, 1);
    swatch.setStrokeStyle(1, hexVersPhaser(DESIGN_TOKENS.contourHud), 0.6);
    swatch.setDepth(depth);
    return swatch;
}

/** @param {number} missing points manquants, zéro ou moins si l'objectif est atteint */
function dailyGoalText(missing) {
    if (missing <= 0) return t("Bravo, défi validé pour aujourd'hui !");
    if (missing === 1) return t('Encore 1 point pour valider le défi.');
    return t('Encore {n} points pour valider le défi.', { n: missing });
}

/**
 * @param {import('phaser').Scene} scene
 * @param {{
 *   cx: number,
 *   y: (offset: number) => number,
 *   entries: { score: number, id: string, skinId?: string }[],
 *   highlightId: string|null,
 *   isDaily: boolean,
 *   dailyGoal: number,
 *   finalScore: number,
 *   special: boolean,
 *   hardcoreMode: boolean,
 *   activeSkin: { label: string },
 * }} opts
 */
export function buildGameOverLeaderboard(scene, opts) {
    const {
        cx,
        y,
        entries,
        highlightId,
        isDaily,
        dailyGoal,
        finalScore,
        special,
        hardcoreMode,
        activeSkin,
    } = opts;
    const leaderboardElements = [];

    if (isDaily) {
        leaderboardElements.push(
            addCenteredText(
                scene,
                cx,
                y(176),
                t('— OBJECTIF : {goal} —', { goal: dailyGoal }),
                menuTextStyle({
                    fontSize: FONT_SIZE_HINT,
                    fill: DESIGN_TOKENS.texteLeaderboard,
                    fontStyle: 'bold',
                }),
                DEPTH.MENU_RAISED
            )
        );
        leaderboardElements.push(
            addFittedCenteredText(
                scene,
                cx,
                y(193),
                dailyGoalText(dailyGoal - finalScore),
                menuTextStyle({
                    fontSize: FONT_SIZE_BADGE,
                    fill: DESIGN_TOKENS.texteMuted,
                }),
                DEPTH.MENU_RAISED,
                GAME_OVER_TEXT_MAX_WIDTH
            )
        );
        return leaderboardElements;
    }

    const boardTitle = special
        ? t(hardcoreMode ? '— CLASSEMENT · {skin} HARDCORE —' : '— CLASSEMENT · {skin} —', {
              skin: activeSkin.label.toUpperCase(),
          })
        : hardcoreMode
          ? t('— CLASSEMENT HARDCORE —')
          : t('— CLASSEMENT · 5 —');
    leaderboardElements.push(
        addFittedCenteredText(
            scene,
            cx,
            y(176),
            boardTitle,
            menuTextStyle({
                fontSize: FONT_SIZE_HINT,
                fill: DESIGN_TOKENS.texteLeaderboard,
                fontStyle: 'bold',
            }),
            DEPTH.MENU_RAISED,
            GAME_OVER_TEXT_MAX_WIDTH
        )
    );

    if (!entries.length) {
        leaderboardElements.push(
            addCenteredText(
                scene,
                cx,
                y(195),
                t('Aucun score classé'),
                menuTextStyle({ fontSize: FONT_SIZE_BADGE, fill: DESIGN_TOKENS.texteMuted }),
                DEPTH.MENU_RAISED
            )
        );
    }

    entries.forEach((entry, i) => {
        const isNew = entry.id === highlightId;
        const rank = i === 0 ? '👑' : `${i + 1}.`;
        const rowY = y(191 + i * 13);
        if (!special) {
            leaderboardElements.push(
                drawEntrySkinSwatch(
                    scene,
                    cx - 62,
                    rowY,
                    entry.skinId ?? 'classic',
                    DEPTH.MENU_RAISED
                )
            );
        }
        leaderboardElements.push(
            addCenteredText(
                scene,
                cx,
                rowY,
                `${rank} ${entry.score}`,
                menuTextStyle({
                    fontSize: FONT_SIZE_SMALL,
                    fill: isNew
                        ? DESIGN_TOKENS.accentLeaderboardNew
                        : i === 0
                          ? DESIGN_TOKENS.accentTitre
                          : DESIGN_TOKENS.texteMuted,
                    fontStyle: isNew || i === 0 ? 'bold' : 'normal',
                }),
                DEPTH.MENU_RAISED
            )
        );
    });

    return leaderboardElements;
}
