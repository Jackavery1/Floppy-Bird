/**
 * Stockage du classement : Redis (Upstash) par son API HTTP, sans dépendance.
 * `CLASSEMENT_MEMOIRE=1` le remplace par la mémoire, pour les tests et le développement.
 */
const TAILLE_TABLEAU = 100;
const LIGNES_AFFICHEES = 10;
const DUREE_DEFI_S = 3 * 24 * 3600;
/** Un pseudo reste réservé un an après la dernière publication. */
const DUREE_PSEUDO_S = 365 * 24 * 3600;
const PREFIXE = 'floppy:';

const env = (nom) => globalThis.process?.env?.[nom];
const adresse = () => env('KV_REST_API_URL') ?? env('UPSTASH_REDIS_REST_URL');
const jetonAcces = () => env('KV_REST_API_TOKEN') ?? env('UPSTASH_REDIS_REST_TOKEN');
const enMemoire = () => env('CLASSEMENT_MEMOIRE') === '1';

/** Clé de signature des parties : l'accès à la base, jamais envoyé au navigateur. */
export function cleSecrete() {
    if (enMemoire()) return 'memoire';
    const cle = jetonAcces();
    if (!cle) throw new Error('Base Redis non reliée au projet Vercel');
    return cle;
}

async function redis(...commandes) {
    const reponse = await fetch(`${adresse()}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cleSecrete()}` },
        body: JSON.stringify(commandes),
    });
    if (!reponse.ok) throw new Error(`Redis ${reponse.status}`);
    return (await reponse.json()).map(({ result, error }) => {
        if (error) throw new Error(error);
        return result;
    });
}

const memoire = { compteurs: new Map(), tableaux: new Map(), pseudos: new Map() };

export function viderMemoire() {
    memoire.compteurs.clear();
    memoire.tableaux.clear();
    memoire.pseudos.clear();
}

/** Nombre d'appels pour cette clé, oubliée après deux minutes. */
export async function compter(cle, dureeS = 120) {
    if (enMemoire()) {
        const total = (memoire.compteurs.get(cle) ?? 0) + 1;
        memoire.compteurs.set(cle, total);
        return total;
    }
    const [total] = await redis(['INCR', PREFIXE + cle], ['EXPIRE', PREFIXE + cle, String(dureeS)]);
    return total;
}

/** Le premier à publier sous un pseudo le garde. @returns {Promise<boolean>} faux s'il est à un autre */
export async function reserverPseudo(pseudo, proprietaire) {
    if (enMemoire()) {
        if (!memoire.pseudos.has(pseudo)) memoire.pseudos.set(pseudo, proprietaire);
        return memoire.pseudos.get(pseudo) === proprietaire;
    }
    const cle = `${PREFIXE}pseudo:${pseudo}`;
    const [, titulaire] = await redis(
        ['SET', cle, proprietaire, 'NX', 'EX', String(DUREE_PSEUDO_S)],
        ['GET', cle]
    );
    if (titulaire !== proprietaire) return false;
    await redis(['EXPIRE', cle, String(DUREE_PSEUDO_S)]);
    return true;
}

const enLignes = (plat) => {
    const lignes = [];
    for (let i = 0; i < plat.length; i += 2)
        lignes.push({ nom: plat[i], score: Number(plat[i + 1]) });
    return lignes;
};

const trier = (tableau) =>
    [...(memoire.tableaux.get(tableau) ?? new Map())]
        .map(([nom, score]) => ({ nom, score }))
        .sort((a, b) => b.score - a.score);

/** @returns {Promise<{ lignes: { nom: string, score: number }[] }>} */
export async function lireTableauScores(tableau) {
    if (enMemoire()) return { lignes: trier(tableau).slice(0, LIGNES_AFFICHEES) };
    const [plat] = await redis([
        'ZRANGE',
        PREFIXE + tableau,
        '0',
        String(LIGNES_AFFICHEES - 1),
        'REV',
        'WITHSCORES',
    ]);
    return { lignes: enLignes(plat) };
}

/** Garde le meilleur score de chaque pseudo, et les 100 premiers. Rang à partir de 1. */
export async function publierScore(tableau, nom, score) {
    if (enMemoire()) {
        const scores = memoire.tableaux.get(tableau) ?? new Map();
        scores.set(nom, Math.max(score, scores.get(nom) ?? 0));
        memoire.tableaux.set(tableau, scores);
        const lignes = trier(tableau);
        return {
            lignes: lignes.slice(0, LIGNES_AFFICHEES),
            rang: lignes.findIndex((ligne) => ligne.nom === nom) + 1,
        };
    }
    const cle = PREFIXE + tableau;
    const commandes = [
        ['ZADD', cle, 'GT', String(score), nom],
        ['ZREMRANGEBYRANK', cle, '0', String(-TAILLE_TABLEAU - 1)],
        ['ZREVRANK', cle, nom],
        ['ZRANGE', cle, '0', String(LIGNES_AFFICHEES - 1), 'REV', 'WITHSCORES'],
    ];
    if (tableau.startsWith('defi:')) commandes.push(['EXPIRE', cle, String(DUREE_DEFI_S)]);
    const [, , rang, plat] = await redis(...commandes);
    return { lignes: enLignes(plat), rang: rang === null ? null : rang + 1 };
}
