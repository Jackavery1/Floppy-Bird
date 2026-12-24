/**
 * Textes de l'interface. Le français est la langue source : chaque texte est sa propre clé,
 * les autres langues vivent dans `src/langues/`. La langue est lue une fois au chargement,
 * en changer recharge la page.
 */
import { STORAGE_KEYS } from './storageKeys.js';
import { EN } from './langues/en.js';

export const LANGUAGES = Object.freeze({ fr: 'FRANÇAIS', en: 'ENGLISH' });

const DICTIONARIES = { en: EN };

/** Choix enregistré, sinon langue du navigateur (français si inconnue). */
export function detectLanguage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.language);
        if (saved && saved in LANGUAGES) return saved;
    } catch {
        /* stockage indisponible */
    }
    const browser = typeof navigator === 'undefined' ? '' : (navigator.language ?? '');
    return browser === '' || browser.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

let current = detectLanguage();

export function getLanguage() {
    return current;
}

/** Réservé aux tests : change la langue sans recharger. */
export function setLanguageForTests(language) {
    current = language;
}

/**
 * Traduit un texte français. `{nom}` est remplacé par `vars.nom`.
 * @param {string} text
 * @param {Record<string, string | number>} [vars]
 */
export function t(text, vars) {
    const template = DICTIONARIES[current]?.[text] ?? text;
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, key) => String(vars[key] ?? match));
}

/** Enregistre la langue suivante puis recharge la page. */
export function cycleLanguage(reload = () => location.reload()) {
    const ids = Object.keys(LANGUAGES);
    const next = ids[(ids.indexOf(current) + 1) % ids.length];
    try {
        localStorage.setItem(STORAGE_KEYS.language, next);
    } catch {
        return;
    }
    reload();
}

/** Traduit la coquille HTML : éléments `data-i18n` et attribut `lang`. */
export function translateShell(doc = document) {
    if (doc.documentElement) doc.documentElement.lang = current;
    doc.querySelectorAll?.('[data-i18n]').forEach((el) => {
        el.textContent = t(el.textContent.trim().replace(/\s+/g, ' '));
    });
}

/** Espaces insécables du français : « : », « ? » ou « ! » ne commencent jamais une ligne. @param {string} text */
export const insecables = (text) =>
    text.replace(/ (?=[:;?!»·])/g, '\u00a0').replace(/« /g, '«\u00a0');
