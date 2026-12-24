/* Affiche une explication si le jeu ne démarre pas : tout de suite quand un script manque, sinon après 20 s. */
(function () {
    var enAnglais = !/^fr/i.test(navigator.language || 'fr');
    function expliquer() {
        var el = document.getElementById('loading');
        if (!el || el.classList.contains('hidden')) return;
        el.textContent = enAnglais
            ? 'The game could not load. Check your connection, then reload the page.'
            : 'Impossible de charger le jeu. Vérifie ta connexion, puis recharge la page.';
        if (/^(localhost|127\.)/.test(location.hostname))
            el.textContent += ' En local : npm run dev, pas Live Server.';
    }
    window.addEventListener(
        'error',
        function (event) {
            if (event.target && event.target.tagName === 'SCRIPT') expliquer();
        },
        true
    );
    setTimeout(expliquer, 20000);
})();
