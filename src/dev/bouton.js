/** Petit bouton « DEV », en bas à gauche. */
export function installDevButton(game, doc = document) {
    const button = doc.createElement('button');
    button.id = 'dev-bouton';
    button.type = 'button';
    button.textContent = 'DEV';
    button.setAttribute('aria-label', 'Mode développeur');
    button.addEventListener('click', async () => {
        const { ouvrirPanneau } = await import('./panneau.js');
        ouvrirPanneau(game);
        button.blur();
    });
    doc.body.append(button);
    // Une fenêtre modale rend le reste de la page inerte : le bouton s'y installe, puis en ressort.
    new MutationObserver(() => {
        const home = doc.getElementById('legacy-fenetre') ?? doc.body;
        if (button.parentElement !== home) home.append(button);
    }).observe(doc.body, { childList: true });
}
