import { isSpecialSkin } from './skins/index.js';

/** @param {string|null|undefined} skinId */
export function routedSkinId(skinId) {
    // Les personnages de l'aventure ont chacun leurs scores.
    if (skinId?.startsWith?.('perso-')) return skinId;
    return isSpecialSkin(skinId) ? skinId : null;
}
