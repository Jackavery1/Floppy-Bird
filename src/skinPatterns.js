import { t } from './i18n.js';
/** @typedef {{
 *   tagline: string,
 *   goalOffset: number,
 *   gravityMult: number,
 *   jumpMult: number,
 *   speedMult: number,
 * }} SkinPattern */

/** @type {Record<string, SkinPattern>} */
const SKIN_PATTERNS = Object.freeze({
    classic: {
        tagline: t('Équilibré'),
        goalOffset: 0,
        gravityMult: 1,
        jumpMult: 1,
        speedMult: 1,
    },
    lavande: {
        tagline: t('Léger · chute douce'),
        goalOffset: 0,
        gravityMult: 0.96,
        jumpMult: 1,
        speedMult: 1,
    },
    ruby: {
        tagline: t('Amplis plus rapides'),
        goalOffset: 1,
        gravityMult: 1,
        jumpMult: 1,
        speedMult: 1.05,
    },
    ambre: {
        tagline: t('Rythme soutenu'),
        goalOffset: 0,
        gravityMult: 1,
        jumpMult: 1,
        speedMult: 1.03,
    },
    ocean: {
        tagline: t('Chute lente · saut ample'),
        goalOffset: 0,
        gravityMult: 0.92,
        jumpMult: 1.05,
        speedMult: 1,
    },
    corail: {
        tagline: t('Saut généreux'),
        goalOffset: 1,
        gravityMult: 1,
        jumpMult: 1.06,
        speedMult: 1,
    },
    forest: {
        tagline: t('Gravité renforcée'),
        goalOffset: 1,
        gravityMult: 1.05,
        jumpMult: 1,
        speedMult: 1,
    },
    minuit: {
        tagline: t('Chute dense'),
        goalOffset: 1,
        gravityMult: 1.03,
        jumpMult: 1,
        speedMult: 1.02,
    },
    armure: {
        tagline: t('Lourd · chute rapide'),
        goalOffset: 2,
        gravityMult: 1.08,
        jumpMult: 0.96,
        speedMult: 1,
    },
    mushu: {
        tagline: t('Saut explosif'),
        goalOffset: 1,
        gravityMult: 1,
        jumpMult: 1.12,
        speedMult: 1,
    },
    phoenix: {
        tagline: t('Flambée · saut vif'),
        goalOffset: 2,
        gravityMult: 1.05,
        jumpMult: 1.14,
        speedMult: 1.04,
    },
    fantome: {
        tagline: t('Ultra-léger'),
        goalOffset: 2,
        gravityMult: 0.88,
        jumpMult: 1.04,
        speedMult: 0.98,
    },
    glace: {
        tagline: t('Glissant · amplis rapides'),
        goalOffset: 1,
        gravityMult: 0.82,
        jumpMult: 1,
        speedMult: 1.07,
    },
    tempete: {
        tagline: t('Chaos · chute lourde'),
        goalOffset: 2,
        gravityMult: 1.05,
        jumpMult: 0.92,
        speedMult: 1.13,
    },
    cosmos: {
        tagline: t('Apesanteur lunaire'),
        goalOffset: 3,
        gravityMult: 0.76,
        jumpMult: 1.1,
        speedMult: 0.94,
    },
    neon: {
        tagline: t('Vitesse cyber'),
        goalOffset: 3,
        gravityMult: 1,
        jumpMult: 1,
        speedMult: 1.1,
    },
});

/** @param {string} skinId */
export function getSkinPattern(skinId) {
    return SKIN_PATTERNS[skinId] ?? SKIN_PATTERNS.classic;
}

/** @param {import('./config.js').DifficultyConfig} diffConfig @param {string} skinId @param {{
 *   minGravityMult?: number,
 *   maxJumpMult?: number,
 *   minSpeedMult?: number,
 * }} [clamp] */
export function applySkinPatternToDifficulty(diffConfig, skinId, clamp = {}) {
    const p = getSkinPattern(skinId);
    const gravityMult =
        clamp.minGravityMult != null
            ? Math.max(p.gravityMult, clamp.minGravityMult)
            : p.gravityMult;
    const jumpMult =
        clamp.maxJumpMult != null ? Math.min(p.jumpMult, clamp.maxJumpMult) : p.jumpMult;
    const speedMult =
        clamp.minSpeedMult != null ? Math.max(p.speedMult, clamp.minSpeedMult) : p.speedMult;
    return {
        ...diffConfig,
        gravity: diffConfig.gravity * gravityMult,
        jumpPower: diffConfig.jumpPower * jumpMult,
        speed: diffConfig.speed * speedMult,
    };
}
