import { t } from '../../i18n.js';
import {
    GAME_OVER_RESTART_BTN_WIDTH,
    GAME_OVER_WORLD_BTN_HEIGHT,
    MIN_CTA_TOUCH,
    TOUCH_TARGETS,
    UI_LAYOUT,
} from '../shared/uiLayoutConstants.js';

/** Boutons overlay a11y — écran game over. */
export const GAME_OVER_CONTROL_DEFS = Object.freeze({
    gameOverWorld: {
        id: 'a11y-gameover-world',
        label: t('Classement mondial'),
        x: TOUCH_TARGETS.gameOverWorld.x,
        y: TOUCH_TARGETS.gameOverWorld.y,
        width: GAME_OVER_RESTART_BTN_WIDTH,
        height: GAME_OVER_WORLD_BTN_HEIGHT,
    },
    gameOverRestart: {
        id: 'a11y-gameover-restart',
        label: t('Rejouer'),
        x: TOUCH_TARGETS.gameOverRestart.x,
        y: TOUCH_TARGETS.gameOverRestart.y,
        width: GAME_OVER_RESTART_BTN_WIDTH,
        height: MIN_CTA_TOUCH,
    },
    gameOverMenu: {
        id: 'a11y-gameover-menu',
        label: t('Retour au menu'),
        x: TOUCH_TARGETS.gameOverMenu.x,
        y: TOUCH_TARGETS.gameOverMenu.y,
        width: UI_LAYOUT.menuBtn.width,
        height: MIN_CTA_TOUCH,
    },
    gameOverShare: {
        id: 'a11y-gameover-share',
        label: t('Partager le score'),
        x: TOUCH_TARGETS.gameOverShare.x,
        y: TOUCH_TARGETS.gameOverShare.y,
        width: UI_LAYOUT.menuBtn.width,
        height: MIN_CTA_TOUCH,
    },
});
