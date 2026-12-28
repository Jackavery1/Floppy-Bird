import { getRenderScale } from './renderScale.js';
import { t } from './i18n.js';
import { GAME_CONFIG } from './config.js';
import { getBackgroundCanvasColor } from './textures/index.js';
import { GameScene } from './GameScene.js';

export function createPhaserGameConfig(Phaser) {
    return {
        type: Phaser.AUTO,
        parent: 'game-container',
        width: GAME_CONFIG.width * getRenderScale(),
        height: GAME_CONFIG.height * getRenderScale(),
        backgroundColor: getBackgroundCanvasColor(),
        scale: {
            mode: Phaser.Scale.NONE,
            autoCenter: Phaser.Scale.NO_CENTER,
        },
        // Sans plafond de démarrage : à 30 img/s le jeu garde sa vitesse dès la première image.
        fps: { panicMax: 0 },
        // Tout le son passe par `audioEngine.js`.
        audio: { noAudio: true },
        scene: GameScene,
        // Aucun effet Phaser n'est utilisé : sans ça, il réserve plus de 80 images de travail,
        // environ 90 Mo de mémoire graphique, à chaque lancement.
        disablePreFX: true,
        disablePostFX: true,
        render: {
            pixelArt: true,
            antialias: false,
            roundPixels: true,
        },
    };
}

/** Affiche un message utilisateur si le boot Phaser / WebGL échoue. */
export function showBootFailure(err) {
    console.error('[Maestro Legacy] Échec du démarrage', err);
    const el = document.getElementById('loading');
    if (!el) return;
    el.classList.remove('hidden');
    el.innerHTML =
        `${t('Impossible de démarrer le jeu.')}<br><br>` +
        `${t('Vérifie que WebGL ou Canvas est disponible, puis recharge la page.')}<br>` +
        (import.meta.env?.DEV
            ? 'En local : <strong>npm run dev</strong> (Vite), pas Live Server.<br>' +
              'Après build : <strong>npm run preview</strong>.'
            : '');
}

export function initGame(Phaser, onReady) {
    try {
        const game = new Phaser.Game(createPhaserGameConfig(Phaser));
        game.events.once('ready', () => onReady(game));
        return game;
    } catch (err) {
        showBootFailure(err);
        throw err;
    }
}
