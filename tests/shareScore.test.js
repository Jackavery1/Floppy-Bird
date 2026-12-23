import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildShareText, shareRound } from '../src/shareScore.js';

const round = { score: 23, dailyGoal: 0, difficulty: 'normal', hardcore: false };

describe('shareScore', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('location', { href: 'https://jeu.test/sous-dossier/?score=4#x' });
        return () => {
            vi.unstubAllGlobals();
            vi.runAllTimers();
            vi.useRealTimers();
        };
    });

    it('rédige le texte selon le mode', () => {
        expect(buildShareText(round)).toBe(
            'J’ai fait 23 à Décibec: Legacy (normal). Tu fais mieux ?'
        );
        expect(buildShareText({ ...round, hardcore: true })).toContain('(hardcore normal)');
        expect(buildShareText({ ...round, dailyGoal: 21 })).toMatch(
            /^Défi du jour #\d{4} .*23\/21/
        );
    });

    it('ouvre la feuille de partage une seule fois par toucher', async () => {
        const share = vi.fn(async () => {});
        expect(await shareRound(round, { share })).toBe('shared');
        expect(await shareRound(round, { share })).toBe('busy');
        expect(share).toHaveBeenCalledOnce();
    });

    it('sans feuille de partage, copie le texte et le lien', async () => {
        const writeText = vi.fn(async () => {});
        expect(await shareRound(round, { clipboard: { writeText } })).toBe('copied');
        expect(writeText.mock.calls[0][0]).toContain(
            'https://jeu.test/sous-dossier/?score=23&mode=normal'
        );
    });

    it('un partage annulé ne lève pas d’erreur', async () => {
        const share = vi.fn(async () => {
            throw new Error('AbortError');
        });
        expect(await shareRound(round, { share })).toBe('failed');
    });
});
