// Les tests vérifient les textes sources (français), quelle que soit la langue de la machine.
// Node 20, utilisé en CI, n'a pas de `navigator`.
globalThis.navigator ??= {};
Object.defineProperty(globalThis.navigator, 'language', { value: 'fr-FR', configurable: true });
