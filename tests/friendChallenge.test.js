import { afterEach, describe, expect, it } from 'vitest';
import { getDailyChallengeCode } from '../src/dailyChallenge.js';
import {
    buildChallengeUrl,
    isRivalRound,
    parseRival,
    rivalMenuHint,
    setRivalForTests,
    takeRivalVictory,
} from '../src/friendChallenge.js';

const base = 'https://exemple.fr/';
const round = { score: 23, dailyGoal: 0, difficulty: 'normal', hardcore: false };
const readBack = (r) => parseRival(new URL(buildChallengeUrl(base, r)).search);

describe('friendChallenge', () => {
    afterEach(() => setRivalForTests(null));

    it('le lien partagé redonne le même défi', () => {
        expect(readBack(round)).toEqual({
            score: 23,
            difficulty: 'normal',
            daily: false,
            hardcore: false,
        });
        expect(readBack({ ...round, hardcore: true })).toMatchObject({ hardcore: true });
        expect(readBack({ ...round, dailyGoal: 21 })).toMatchObject({ daily: true });
    });

    it('un score nul donne un lien simple', () => {
        expect(buildChallengeUrl(base, { ...round, score: 0 })).toBe(base);
    });

    it('refuse les liens abîmés ou trafiqués', () => {
        for (const search of [
            '',
            '?score=23',
            '?score=0&mode=normal',
            '?score=-5&mode=normal',
            '?score=1e9&mode=normal',
            '?score=99999&mode=normal',
            '?score=23&mode=toString',
            '?score=<b>&mode=normal',
        ]) {
            expect(parseRival(search), search).toBeNull();
        }
    });

    it('ignore le défi du jour d’une autre date', () => {
        const day = new Date(2026, 11, 22);
        const search = `?score=9&mode=easy&defi=${getDailyChallengeCode(day)}`;
        expect(parseRival(search, day)).toMatchObject({ daily: true });
        expect(parseRival(search, new Date(2026, 11, 23))).toBeNull();
    });

    it('ne compte que dans les mêmes conditions de jeu', () => {
        setRivalForTests(readBack(round));
        const scene = { difficulty: 'normal', playMode: 'classic', hardcoreMode: false };
        expect(isRivalRound(scene)).toBe(true);
        expect(isRivalRound({ ...scene, difficulty: 'easy' })).toBe(false);
        expect(isRivalRound({ ...scene, trainingMode: true })).toBe(false);
        expect(isRivalRound({ ...scene, hardcoreMode: true })).toBe(false);
        expect(isRivalRound({ ...scene, playMode: 'daily' })).toBe(false);
    });

    it('annonce la victoire une fois, au point qui dépasse l’ami', () => {
        setRivalForTests(readBack(round));
        const scene = { difficulty: 'normal', playMode: 'classic', hardcoreMode: false };
        expect(rivalMenuHint()).toBe('Bats ton ami : 23 pts (normal)');
        expect(takeRivalVictory(scene, 23)).toBe(false);
        expect(takeRivalVictory(scene, 24)).toBe(true);
        expect(takeRivalVictory(scene, 25)).toBe(false);
        expect(rivalMenuHint()).toBe('Ami battu ! Partage ton score');
    });

    it('sans défi, le menu reste inchangé', () => {
        expect(rivalMenuHint()).toBeNull();
    });
});
