import { classementActif } from '../../classement/service.js';

export { CONTROL_DEFS } from './uiDomAccessibilityControlDefs.js';

export const MENU_CONTROL_KEYS = Object.freeze([
    'menuDiffEasy',
    'menuDiffNormal',
    'menuDiffHard',
    'menuAdventure',
    'menuEndless',
    'menuBack',
    'menuPersoPrev',
    'menuPersoNext',
    'menuPersos',
    'menuStart',
    'menuDaily',
    'menuScores',
    'menuOptions',
]);

const OPTIONS_TAB_CONTROL_KEYS = Object.freeze([
    'menuOptionsTabControls',
    'menuOptionsTabPreferences',
]);

export const OPTIONS_CONTROL_KEYS = Object.freeze([
    ...OPTIONS_TAB_CONTROL_KEYS,
    'menuTraining',
    'menuTrainingSpeed',
    'menuHardcore',
    'menuMute',
    'menuMusic',
    'menuHaptics',
    'menuLanguage',
    'menuOptionsClose',
]);

export const GAME_OVER_CONTROL_KEYS = Object.freeze([
    ...(classementActif() ? ['gameOverWorld'] : []),
    'gameOverRestart',
    'gameOverMenu',
    'gameOverShare',
]);

export const PLAYING_CONTROL_KEYS = Object.freeze(['pause', 'playJump', 'playTutorialSkip']);

export const PAUSE_OVERLAY_CONTROL_KEYS = Object.freeze(['pauseResume', 'pauseMenu']);
