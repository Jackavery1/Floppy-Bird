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
        title: t('Dix amplis'),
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
    {
        id: 'legacy_larsen',
        title: t('Première scène'),
        desc: t('Battre Larsen'),
        check: ({ adventure }) => Boolean(adventure?.gagnes.includes('riffbec-boss')),
        timing: 'adventure',
    },
    {
        id: 'legacy_silence',
        title: t('Plus jamais le Silence'),
        desc: t('Délivrer Maestro'),
        check: ({ adventure }) => Boolean(adventure?.gagnes.includes('final')),
        timing: 'adventure',
    },
    {
        id: 'legacy_notes',
        title: t('Oreille absolue'),
        desc: t('Attraper 500 notes dans l’aventure'),
        check: ({ adventure }) => (adventure?.notes ?? 0) >= 500,
        timing: 'adventure',
    },
    {
        id: 'legacy_tour',
        title: t('En tournée'),
        desc: t('Battre les treize boss d’affilée'),
        check: ({ adventure }) => (adventure?.tournee ?? 0) >= 13,
        timing: 'adventure',
    },
    {
        id: 'legacy_encore',
        title: t('Le rappel'),
        desc: t('Voler avec Maestro entre les tuyaux'),
        check: ({ adventure }) => Boolean(adventure?.gagnes.includes('maestro-1')),
        timing: 'adventure',
    },
    {
        id: 'legacy_stars',
        title: t('Cent étoiles'),
        desc: t('Réunir 100 étoiles dans l’aventure'),
        check: ({ adventure }) => (adventure?.etoiles ?? 0) >= 100,
        timing: 'adventure',
    },
]);
