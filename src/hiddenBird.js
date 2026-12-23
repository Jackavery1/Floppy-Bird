/**
 * L'oiseau caché : le premier héros du jeu, et ses apparences, ne se montrent qu'après un très
 * grand score en mode sans fin. D'ici là, Riffbec vole à sa place, avec les mêmes règles.
 */
import { DIFFICULTY } from './config.js';
import { loadBestHardcoreScore, loadHighScore } from './highScores.js';
import { loadSelectedSkin } from './metaStorage.js';

/** En normal, en difficile ou en hardcore. Le mode facile ne compte pas. */
export const HIDDEN_BIRD_SCORE = 50;
export const HERO_LOOK = 'riffbec';

export function isBirdFound() {
    const best = Math.max(
        loadHighScore(DIFFICULTY.NORMAL, false),
        loadHighScore(DIFFICULTY.HARD, false),
        loadBestHardcoreScore()
    );
    return best >= HIDDEN_BIRD_SCORE;
}

/** Apparence à l'écran ; les règles de vol restent celles du skin. @param {string} skinId */
export function resolveLook(skinId) {
    if (!isBirdFound()) return HERO_LOOK;
    // Une fois l'oiseau trouvé, on peut toujours préférer Riffbec.
    return skinId === 'classic' && loadSelectedSkin() === HERO_LOOK ? HERO_LOOK : skinId;
}
