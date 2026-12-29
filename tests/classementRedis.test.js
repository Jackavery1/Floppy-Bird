import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import { compter, lireTableauScores, publierScore, reserverPseudo } from '../api/_stockage.js';

/**
 * Le classement sur un vrai Redis, derrière la même API HTTP qu'Upstash.
 * Ignoré quand `redis-server` n'est pas installé ; la CI l'installe.
 */
const installe = spawnSync('redis-server', ['--version']).status === 0;
const PORT = 6399;

/** Lit une réponse Redis. @returns {[any, number]} la valeur et la position suivante */
function lire(texte, i) {
    const fin = texte.indexOf('\r\n', i);
    if (fin < 0) throw new RangeError('incomplet');
    const [genre, corps, suite] = [texte[i], texte.slice(i + 1, fin), fin + 2];
    if (genre === '+') return [{ result: corps }, suite];
    if (genre === '-') return [{ error: corps }, suite];
    if (genre === ':') return [{ result: Number(corps) }, suite];
    const taille = Number(corps);
    if (taille < 0) return [{ result: null }, suite];
    if (genre === '$') {
        if (texte.length < suite + taille + 2) throw new RangeError('incomplet');
        return [{ result: texte.slice(suite, suite + taille) }, suite + taille + 2];
    }
    const valeurs = [];
    let position = suite;
    for (let n = 0; n < taille; n++) {
        const [valeur, apres] = lire(texte, position);
        valeurs.push(valeur.result);
        position = apres;
    }
    return [{ result: valeurs }, position];
}

function envoyer(commandes) {
    return new Promise((reussi, rate) => {
        const prise = net.connect(PORT, '127.0.0.1');
        let recu = '';
        prise.setEncoding('latin1');
        prise.on('error', rate);
        prise.on('data', (morceau) => {
            recu += morceau;
            try {
                const reponses = [];
                let position = 0;
                while (reponses.length < commandes.length) {
                    const [reponse, suite] = lire(recu, position);
                    reponses.push(reponse);
                    position = suite;
                }
                prise.end();
                reussi(JSON.parse(Buffer.from(JSON.stringify(reponses), 'latin1').toString()));
            } catch (erreur) {
                if (!(erreur instanceof RangeError)) rate(erreur);
            }
        });
        for (const commande of commandes) {
            const mots = commande.map((mot) => `$${Buffer.byteLength(mot)}\r\n${mot}\r\n`);
            prise.write(`*${mots.length}\r\n${mots.join('')}`);
        }
    });
}

describe.skipIf(!installe)('classement sur un vrai Redis', () => {
    let redis;
    let pont;

    beforeAll(async () => {
        redis = spawn('redis-server', ['--port', String(PORT), '--save', '', '--appendonly', 'no']);
        await vi.waitFor(() => envoyer([['PING']]), { timeout: 5000 });
        pont = http.createServer(async (requete, reponse) => {
            const autorise = requete.headers.authorization === 'Bearer secret';
            let corps = '';
            for await (const morceau of requete) corps += morceau;
            reponse.statusCode = autorise && requete.url === '/pipeline' ? 200 : 401;
            reponse.end(JSON.stringify(autorise ? await envoyer(JSON.parse(corps)) : []));
        });
        await new Promise((pret) => pont.listen(0, '127.0.0.1', pret));
        vi.stubEnv('CLASSEMENT_MEMOIRE', '');
        vi.stubEnv('KV_REST_API_URL', `http://127.0.0.1:${pont.address().port}`);
        vi.stubEnv('KV_REST_API_TOKEN', 'secret');
    });

    afterAll(() => {
        vi.unstubAllEnvs();
        pont?.close();
        redis?.kill();
    });

    it('garde le meilleur score, trie et donne le rang', async () => {
        await publierScore('classique:normal', 'Zoé', 12);
        await publierScore('classique:normal', 'Ali', 30);
        expect((await publierScore('classique:normal', 'Zoé', 5)).rang).toBe(2);
        const { rang, lignes } = await publierScore('classique:normal', 'Zoé', 41);
        expect(rang).toBe(1);
        expect(lignes).toEqual([
            { nom: 'Zoé', score: 41 },
            { nom: 'Ali', score: 30 },
        ]);
        expect(await lireTableauScores('classique:hard')).toEqual({ lignes: [] });
    });

    it('ne garde que les cent premiers', async () => {
        for (let i = 1; i <= 105; i++) await publierScore('hardcore:hard', `joueur${i}`, i);
        const [{ result: total }] = await envoyer([['ZCARD', 'floppy:hardcore:hard']]);
        expect(total).toBe(100);
        expect((await publierScore('hardcore:hard', 'dernier', 1)).rang).toBeNull();
        const { lignes } = await lireTableauScores('hardcore:hard');
        expect(lignes).toHaveLength(10);
        expect(lignes[0]).toEqual({ nom: 'joueur105', score: 105 });
    });

    it('réserve un pseudo au premier, pour un an', async () => {
        expect(await reserverPseudo('ali', 'a')).toBe(true);
        expect(await reserverPseudo('ali', 'b')).toBe(false);
        expect(await reserverPseudo('ali', 'a')).toBe(true);
        const [{ result: duree }] = await envoyer([['TTL', 'floppy:pseudo:ali']]);
        expect(duree).toBeGreaterThan(364 * 24 * 3600);
    });

    it('oublie les défis et les compteurs après leur durée', async () => {
        await publierScore('defi:2026-12-24:easy', 'Ali', 9);
        expect([await compter('appels:x'), await compter('appels:x')]).toEqual([1, 2]);
        const durees = await envoyer([
            ['TTL', 'floppy:defi:2026-12-24:easy'],
            ['TTL', 'floppy:appels:x'],
            ['TTL', 'floppy:classique:normal'],
        ]);
        const [defi, appels, classique] = durees.map(({ result }) => result);
        expect(defi).toBeGreaterThan(3 * 24 * 3600 - 10);
        expect(appels).toBeGreaterThan(110);
        expect(classique).toBe(-1);
    });
});
