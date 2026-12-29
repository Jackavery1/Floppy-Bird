import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from '../api/classement.js';
import { POST as commencer } from '../api/partie.js';
import { viderMemoire } from '../api/_stockage.js';

const SITE = 'https://jeu.test';
const requete = (chemin, corps, entetes = {}) =>
    new Request(`${SITE}/api/${chemin}`, {
        method: corps ? 'POST' : 'GET',
        headers: { host: 'jeu.test', origin: SITE, 'x-forwarded-for': '1.2.3.4', ...entetes },
        ...(corps ? { body: JSON.stringify(corps) } : {}),
    });

async function jouer(secondes) {
    const { jeton } = await (await commencer(requete('partie', {}))).json();
    vi.advanceTimersByTime(secondes * 1000);
    return jeton;
}
const partie = {
    mode: 'classique',
    difficulte: 'normal',
    nom: 'Joris',
    score: 10,
    cle: 'cle-de-joris-0001',
};
const publier = (corps) => POST(requete('classement', corps));
const erreurDe = async (reponse) => [reponse.status, (await reponse.json()).erreur];

describe('API du classement mondial', () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: new Date('2026-12-23T12:00:00Z') });
        vi.stubEnv('CLASSEMENT_MEMOIRE', '1');
        viderMemoire();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('publie un score et donne le rang', async () => {
        await publier({ ...partie, nom: 'Ana', score: 20, jeton: await jouer(30) });
        const reponse = await publier({ ...partie, jeton: await jouer(20) });
        expect(await reponse.json()).toEqual({
            nom: 'Joris',
            rang: 2,
            lignes: [
                { nom: 'Ana', score: 20 },
                { nom: 'Joris', score: 10 },
            ],
        });
        const lu = await GET(requete('classement?mode=classique&difficulte=normal'));
        expect((await lu.json()).lignes).toHaveLength(2);
    });

    it('chaque personnage a son classement', async () => {
        await publier({ ...partie, perso: 'boulonbat', jeton: await jouer(20) });
        const lire = async (suite) =>
            (
                await (
                    await GET(requete(`classement?mode=classique&difficulte=normal${suite}`))
                ).json()
            ).lignes;
        expect(await lire('&perso=boulonbat')).toHaveLength(1);
        expect(await lire('')).toHaveLength(0);
        const inconnu = await GET(requete('classement?mode=classique&difficulte=normal&perso=x'));
        expect(inconnu.status).toBe(400);
    });

    it('un pseudo appartient au premier qui publie, sans compter la partie refusée', async () => {
        await publier({ ...partie, jeton: await jouer(20) });
        const jeton = await jouer(20);
        const autre = { ...partie, cle: 'cle-d-un-autre-02', jeton };
        for (const nom of ['Joris', 'JORIS', 'jorîs'])
            expect(await erreurDe(await publier({ ...autre, nom }))).toEqual([409, 'nom-pris']);
        expect((await publier({ ...autre, nom: 'Jo' })).status).toBe(200);
        const sansCle = { ...partie, cle: undefined, jeton: await jouer(20) };
        expect(await erreurDe(await publier(sansCle))).toEqual([400, 'cle']);
    });

    it('garde le meilleur score du pseudo', async () => {
        await publier({ ...partie, jeton: await jouer(20) });
        const corps = await (await publier({ ...partie, score: 3, jeton: await jouer(20) })).json();
        expect(corps.lignes).toEqual([{ nom: 'Joris', score: 10 }]);
    });

    it('refuse une partie trop courte, trop vieille, falsifiée ou déjà publiée', async () => {
        expect(await erreurDe(await publier({ ...partie, jeton: await jouer(2) }))).toEqual([
            400,
            'score',
        ]);
        expect(await erreurDe(await publier({ ...partie, jeton: await jouer(7300) }))).toEqual([
            400,
            'expire',
        ]);
        const jeton = await jouer(20);
        const [debut, ...reste] = jeton.split('.');
        const faux = [Number(debut) - 60_000, ...reste].join('.');
        for (const mauvais of [faux, '', undefined])
            expect(await erreurDe(await publier({ ...partie, jeton: mauvais }))).toEqual([
                400,
                'jeton',
            ]);
        expect((await publier({ ...partie, jeton })).status).toBe(200);
        expect(await erreurDe(await publier({ ...partie, jeton }))).toEqual([409, 'deja-publie']);
    });

    it('refuse pseudos, scores et tableaux invalides', async () => {
        const jeton = await jouer(60);
        for (const nom of ['', 'a', 'x'.repeat(13), '<b>oh</b>', 'c0nn4rd'])
            expect(await erreurDe(await publier({ ...partie, nom, jeton }))).toEqual([400, 'nom']);
        for (const score of [0, -1, 1.5, '10', 10_000])
            expect(await erreurDe(await publier({ ...partie, score, jeton }))).toEqual([
                400,
                'score',
            ]);
        for (const tableau of [
            { mode: 'autre' },
            { difficulte: 'x' },
            { mode: 'defi', jour: '2026-12-01' },
            { mode: 'defi', jour: 'hier' },
        ])
            expect(await erreurDe(await publier({ ...partie, ...tableau, jeton }))).toEqual([
                400,
                'tableau',
            ]);
        const reponse = await publier({ ...partie, nom: 'Zoé 2', jeton });
        expect(reponse.status).toBe(200);
    });

    it('limite les appels et refuse un autre site', async () => {
        expect(
            await erreurDe(await commencer(requete('partie', {}, { origin: 'https://autre.test' })))
        ).toEqual([403, 'origine']);
        for (let i = 0; i < 30; i++) await commencer(requete('partie', {}));
        expect(await erreurDe(await commencer(requete('partie', {})))).toEqual([429, 'trop-vite']);
    });

    it('sans base reliée, répond indisponible sans détail', async () => {
        vi.stubEnv('CLASSEMENT_MEMOIRE', '');
        vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(await erreurDe(await commencer(requete('partie', {})))).toEqual([
            503,
            'indisponible',
        ]);
    });

    it('parle à Redis par son API HTTP', async () => {
        vi.stubEnv('CLASSEMENT_MEMOIRE', '');
        vi.stubEnv('KV_REST_API_URL', 'https://redis.test');
        vi.stubEnv('KV_REST_API_TOKEN', 'secret');
        const envois = [];
        let titulaire;
        const reponses = { INCR: 1, EXPIRE: 1, ZADD: 1, ZREMRANGEBYRANK: 0, ZREVRANK: 0 };
        vi.stubGlobal('fetch', async (url, { body, headers }) => {
            expect(url).toBe('https://redis.test/pipeline');
            expect(headers.Authorization).toBe('Bearer secret');
            const commandes = JSON.parse(body);
            envois.push(...commandes);
            return Response.json(
                commandes.map(([nom, , valeur]) => {
                    if (nom === 'SET') titulaire = valeur;
                    const lu = nom === 'GET' ? titulaire : reponses[nom];
                    return { result: lu ?? ['Joris', '10'] };
                })
            );
        });
        const jeton = await jouer(20);
        const defi = { ...partie, mode: 'defi', jour: '2026-12-23', jeton };
        expect(await (await publier(defi)).json()).toEqual({
            nom: 'Joris',
            rang: 1,
            lignes: [{ nom: 'Joris', score: 10 }],
        });
        expect(envois).toContainEqual([
            'ZADD',
            'floppy:defi:2026-12-23:normal',
            'GT',
            '10',
            'Joris',
        ]);
        expect(JSON.stringify(envois)).not.toContain('1.2.3.4');
        expect(JSON.stringify(envois)).not.toContain(partie.cle);
    });
});
