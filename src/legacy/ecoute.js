/** Doigt, souris et clavier de l'aventure. */

/** @param {any} scene @returns {any} les flèches, lues à chaque pas */
export function ecouter(scene) {
    const { input } = scene;
    const viser = (pointeur) => {
        scene.commandes.cible = pointeur.worldY;
    };
    input.on('pointerdown', (pointeur) => {
        viser(pointeur);
        scene.appuyer();
    });
    input.on('pointermove', viser);
    for (const nom of ['pointerup', 'pointerupoutside', 'gameout'])
        input.on(nom, () => scene.relacher());
    input.keyboard.on('keydown-SPACE', (event) => {
        if (!event.repeat) scene.appuyer();
    });
    input.keyboard.on('keyup-SPACE', () => scene.relacher());
    input.keyboard.on('keydown-ESC', (event) => {
        // Sinon le même appui refermerait aussitôt la fenêtre de pause.
        event.preventDefault();
        if (scene.mode === 'film') scene.film.passer();
        else scene.mettreEnPause();
    });
    return input.keyboard.addKeys('UP,DOWN');
}
