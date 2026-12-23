import { t } from './i18n.js';
import { HARDCORE_UNLOCK_SCORE } from './hardcoreUnlock.js';
import { GAME_CONFIG } from './config.js';

export function isCoarsePointer() {
    if (typeof matchMedia === 'undefined') return false;
    if (matchMedia('(hover: none) and (pointer: coarse)').matches) return true;
    return matchMedia('(any-pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
}

export function jumpHint() {
    return isCoarsePointer() ? t('TAP : sauter') : t('ESPACE : sauter');
}

export function restartHint() {
    return isCoarsePointer() ? t('TAP : rejouer') : t('ESPACE : rejouer');
}

export function dailyReplayHint() {
    return isCoarsePointer() ? t('TAP : rejouer le défi') : t('ESPACE : rejouer le défi');
}

/** @param {boolean} isDaily */
export function restartHintForMode(isDaily) {
    return isDaily ? dailyReplayHint() : restartHint();
}

export function pauseResumeHint() {
    return isCoarsePointer() ? t('TAP : reprendre') : t('ESPACE / ESC : reprendre');
}

export function menuHint() {
    return isCoarsePointer() ? t('Bouton MENU ci-dessous') : t('M : menu');
}

export function firstRunMenuHintText() {
    return isCoarsePointer()
        ? t('Première partie : touche l’écran pour jouer')
        : t('Première partie : ESPACE pour jouer');
}

/** @param {'easy' | 'normal' | 'hard'} level */
export function difficultyA11yLabel(level) {
    const names = {
        easy: t('Difficulté facile'),
        normal: t('Difficulté normale'),
        hard: t('Difficulté difficile'),
    };
    const keys = { easy: '1', normal: '2', hard: '3' };
    const base = names[level];
    if (isCoarsePointer()) return base;
    return t('{label} — touche {key}', { label: base, key: keys[level] });
}

export function trainingHint() {
    return isCoarsePointer() ? t('Tap : entraînement') : t('T : entraînement');
}

export function trainingToggleLabel(enabled) {
    return enabled ? t('ENTRAÎNEMENT · ON') : t('ENTRAÎNEMENT · OFF');
}

export function hardcoreHint() {
    return isCoarsePointer() ? t('Tap : hardcore') : t('H : hardcore');
}

export function hardcoreToggleLabel(enabled, unlocked = true) {
    if (!unlocked) {
        return t('HARDCORE · dès {min} points', { min: HARDCORE_UNLOCK_SCORE });
    }
    return enabled ? t('HARDCORE · ON') : t('HARDCORE · OFF');
}

export function dailyChallengeHint() {
    return isCoarsePointer() ? t('Tap Défi du jour') : t('D : défi du jour');
}

export function skipTutorialHint() {
    return isCoarsePointer() ? t('TAP : passer') : t('P : passer');
}

/** Commandes structurées pour le panneau OPTIONS (onglet Contrôles). */
export function optionsControlRows() {
    if (isCoarsePointer()) {
        return [
            { key: 'TAP', action: t('sauter · reprendre') },
            { key: t('PAUSE'), action: t('mettre en pause') },
            { key: t('PASSER'), action: t('passer le tutoriel') },
            { key: t('DÉFI'), action: t('défi du jour') },
            { key: t('SCORES'), action: t('records et trophées') },
            { key: t('SKINS'), action: t('apparence') },
            { key: t('OPTIONS'), action: t('modes et réglages') },
        ];
    }
    return [
        { key: t('ESPACE'), action: t('sauter · reprendre') },
        { key: 'D', action: t('défi du jour') },
        { key: '1·2·3', action: t('difficulté') },
        { key: 'T', action: t('entraînement') },
        { key: 'H', action: t('hardcore') },
        { key: 'P', action: t('passer le tutoriel') },
        { key: 'ESC', action: t('pause · reprendre') },
        { key: 'M', action: 'menu' },
        { key: 'S·O·K', action: t('scores · options · skins') },
        { key: '←·→', action: t('apparence') },
    ];
}

export function optionsButtonLabel(_open) {
    return t('OPTIONS');
}

export function optionsAccessibilityLabel() {
    return isCoarsePointer() ? t('Options') : t('Options — touche O');
}

export function scoresButtonLabel(_open) {
    return t('SCORES');
}

export function skinsButtonLabel(_open) {
    return t('SKINS');
}

export function gameOverRestartLabel(_isDaily) {
    return t('REJOUER');
}

export function skinsCycleHint() {
    return isCoarsePointer()
        ? t('Tap une case pour choisir')
        : t('← → : apparence précédente / suivante');
}

export function jumpTutorialText() {
    return isCoarsePointer() ? t('↑  TAP pour sauter') : t('↑  ESPACE pour sauter');
}

export function gapTutorialText() {
    return isCoarsePointer()
        ? t('Vise le corridor\n(le sol reste mortel)')
        : t('Passe entre les amplis\n(le sol reste mortel)');
}

export function scoreTutorialText() {
    return t('+1 point par ampli passé !');
}

export function trainingSpeedLabel(scale) {
    const pct = Math.round(scale * 100);
    return t('VITESSE ENTRAÎNEMENT · {pct} %', { pct });
}

export function trainingTutorialText(scale = GAME_CONFIG.training.timeScale) {
    const pct = Math.round(scale * 100);
    return isCoarsePointer()
        ? t('Entraînement : {pct} % vitesse,\nfantôme de ton meilleur run', { pct })
        : t('Entraînement : chronomètre ×{scale},\nfantôme de ton meilleur run', { scale });
}

export function hardcoreTutorialText() {
    return isCoarsePointer()
        ? t('Hardcore : gaps serrés, chute lourde,\nTOP hardcore séparé')
        : t(
              'Hardcore : gaps serrés, gravité et vitesse +\nTOP hardcore séparé (≠ difficulté Difficile)'
          );
}

/** @param {'pipe' | 'ground' | 'ceiling' | null | undefined} cause */
export function deathCauseLabel(cause) {
    switch (cause) {
        case 'pipe':
            return t('Collision ampli');
        case 'ground':
            return t('Touché le sol');
        case 'ceiling':
            return t('Touché le plafond');
        default:
            return '';
    }
}
