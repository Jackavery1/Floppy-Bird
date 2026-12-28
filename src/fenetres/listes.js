/** Listes de scores et portraits, pour les fenêtres HTML du menu et de l'aventure. */
import { t } from '../i18n.js';
import { element } from '../legacy/commandes.js';
import { cleDe, creerPersonnages } from '../legacy/personnages.js';
import { birdTextureKey } from '../skins/index.js';
import { ensureBirdTexture } from '../textures/index.js';

/**
 * Les cinq meilleures parties de l'appareil.
 * @param {{ score: number, id: string }[]} entries @param {string | null} [enVue] la partie qui vient de finir
 */
export const listeScores = (entries, enVue = null) =>
    element(
        'ol',
        { className: 'scores-liste' },
        entries.map(({ score, id }) =>
            element('li', { className: id === enVue ? 'scores-moi' : '' }, [
                element('span', { textContent: id === enVue ? t('cette partie') : '' }),
                element('strong', { textContent: String(score) }),
            ])
        )
    );

/** Copie un dessin du jeu dans la page. */
function copier(scene, cle, image) {
    const { source, cutX, cutY, cutWidth, cutHeight } = scene.textures.getFrame(cle, image);
    const toile = /** @type {HTMLCanvasElement} */ (
        element('canvas', { width: cutWidth, height: cutHeight })
    );
    toile
        .getContext('2d')
        .drawImage(source.image, cutX, cutY, cutWidth, cutHeight, 0, 0, cutWidth, cutHeight);
    toile.setAttribute('aria-hidden', 'true');
    return toile;
}

/** @param {any} scene @param {string} perso */
export function portraitDe(scene, perso) {
    if (perso === 'floppy') return portraitApparence(scene, 'classic');
    creerPersonnages(scene);
    return copier(scene, perso === 'riffbec' ? 'lg-riffbec-milieu' : cleDe(perso));
}

/** @param {any} scene @param {string} apparence tenue de Floppy */
export function portraitApparence(scene, apparence) {
    ensureBirdTexture(scene, apparence);
    return copier(scene, birdTextureKey(apparence), 1);
}
