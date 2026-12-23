import { afterEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cycleLanguage, detectLanguage, setLanguageForTests, t } from '../src/i18n.js';
import { EN } from '../src/langues/en.js';
import skins from '../src/skins/skinDefinitions.json';

function sourceFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return sourceFiles(full);
        return entry.name.endsWith('.js') ? [full] : [];
    });
}

describe('i18n', () => {
    afterEach(() => {
        setLanguageForTests('fr');
        vi.unstubAllGlobals();
    });

    it('rend le français tel quel et remplace les variables', () => {
        expect(t('LANGUE · {language}', { language: 'FRANÇAIS' })).toBe('LANGUE · FRANÇAIS');
    });

    it('traduit en anglais, et garde le français si la traduction manque', () => {
        setLanguageForTests('en');
        expect(t('Collision tuyau')).toBe('Hit a pipe');
        expect(t('texte inconnu')).toBe('texte inconnu');
    });

    it('chaque texte passé à t() a sa traduction anglaise', () => {
        const missing = new Set();
        for (const file of sourceFiles('src')) {
            const code = readFileSync(file, 'utf8');
            for (const [, single, double] of code.matchAll(
                /(?<![\w.])t\(\s*(?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g
            )) {
                const key = (single ?? double).replace(/\\n/g, '\n');
                if (!(key in EN)) missing.add(key);
            }
        }
        for (const { label, hint } of Object.values(skins)) {
            for (const key of [label, hint]) if (!(key in EN)) missing.add(key);
        }
        expect([...missing]).toEqual([]);
    });

    it('les variables sont les mêmes dans les deux langues', () => {
        const names = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
        for (const [fr, en] of Object.entries(EN)) expect(names(en), fr).toEqual(names(fr));
    });

    it('détecte la langue : choix enregistré, puis navigateur', () => {
        vi.stubGlobal('localStorage', { getItem: () => null });
        vi.stubGlobal('navigator', { language: 'en-US' });
        expect(detectLanguage()).toBe('en');
        vi.stubGlobal('navigator', { language: 'fr-CA' });
        expect(detectLanguage()).toBe('fr');
        vi.stubGlobal('localStorage', { getItem: () => 'en' });
        expect(detectLanguage()).toBe('en');
    });

    it('changer de langue enregistre le choix puis recharge', () => {
        const setItem = vi.fn();
        const reload = vi.fn();
        vi.stubGlobal('localStorage', { getItem: () => null, setItem });
        cycleLanguage(reload);
        expect(setItem).toHaveBeenCalledWith('floppy-bird-language', 'en');
        expect(reload).toHaveBeenCalledOnce();
    });
});
