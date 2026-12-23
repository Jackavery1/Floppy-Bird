import { t } from './i18n.js';
import { SKIN_IDS } from './skins/index.js';

export const ACHIEVEMENTS = Object.freeze([
    {
        id: 'first_flight',
        title: t('Premier vol'),
        desc: t('Marquer 1 point'),
        check: (ctx) => ctx.score >= 1,
    },
    {
        id: 'ten_pipes',
        title: t('Dix tuyaux'),
        desc: t('10 points en une partie'),
        check: (ctx) => ctx.score >= 10,
    },
    {
        id: 'score_25',
        title: t('Vingt-cinq'),
        desc: t('25 points en une partie'),
        check: (ctx) => ctx.score >= 25,
    },
    {
        id: 'hardcore_hero',
        title: t('Hardcore'),
        desc: t('8 points en hardcore'),
        check: (ctx) => ctx.hardcore && ctx.score >= 8,
    },
    {
        id: 'daily_flyer',
        title: t('Défi du jour'),
        desc: t("Atteindre l'objectif du défi quotidien"),
        check: (ctx) => ctx.dailyChallenge && ctx.dailyGoalMet,
        timing: 'roundEnd',
    },
    {
        id: 'daily_streak',
        title: t('Régularité'),
        desc: t('3 défis du jour consécutifs'),
        check: (ctx) => ctx.dailyStreak >= 3,
        timing: 'roundEnd',
    },
    {
        id: 'collector',
        title: t('Collectionneur'),
        desc: t('3 skins débloqués'),
        check: (ctx) => ctx.unlockedSkinCount >= 3,
        timing: 'roundEnd',
    },
    {
        id: 'neon_legend',
        title: t('Légende néon'),
        desc: t('Débloquer les {n} skins', { n: SKIN_IDS.length }),
        check: (ctx) => ctx.unlockedSkinCount >= SKIN_IDS.length,
        timing: 'roundEnd',
    },
]);
