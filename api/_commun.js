import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { cleSecrete, compter } from './_stockage.js';

/** Un tuyau passe au plus vite en 0,95 s : en dessous de 0,6 s par point, le score est inventé. */
const SECONDES_PAR_POINT = 0.6;
const DUREE_JETON_MS = 2 * 3600 * 1000;
const APPELS_PAR_MINUTE = 30;
const SCORE_MAX = 9999;
/** Riffbec et Floppy ont le même tableau, sans nom : c'est le premier du jeu. */
const PERSOS = [
    'boulonbat',
    'escarbille',
    'hurlotte',
    'grondin',
    'orguepe',
    'theremite',
    'accordillo',
    'xylofaon',
    'cornemouette',
    'contrebasset',
    'metrognome',
    'maestro',
];
const DIFFICULTES = ['easy', 'normal', 'hard'];
const INTERDITS =
    /merde|putain|connard|connasse|salope|encul|batard|fuck|shit|bitch|nazi|hitler|porn/;

export class Refus extends Error {
    constructor(statut, code) {
        super(code);
        this.statut = statut;
        this.code = code;
    }
}

export function repondre(corps, { statut = 200, cache = 'no-store' } = {}) {
    return Response.json(corps, { status: statut, headers: { 'Cache-Control': cache } });
}

/** Transforme un refus en réponse JSON ; une panne reste muette sur ses détails. */
export async function proteger(action) {
    try {
        return await action();
    } catch (erreur) {
        if (erreur instanceof Refus)
            return repondre({ erreur: erreur.code }, { statut: erreur.statut });
        console.error('[classement]', erreur);
        return repondre({ erreur: 'indisponible' }, { statut: 503 });
    }
}

/** L'adresse IP n'est jamais enregistrée : seule son empreinte sert, deux minutes. */
export async function limiter(requete) {
    const origine = requete.headers.get('origin');
    const hote = requete.headers.get('x-forwarded-host') ?? requete.headers.get('host');
    if (origine && hote && !origine.endsWith(`//${hote}`)) throw new Refus(403, 'origine');
    const ip = (requete.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
    const minute = Math.floor(Date.now() / 60_000);
    const empreinte = createHash('sha256').update(`${cleSecrete()}:${ip}`).digest('hex');
    if ((await compter(`appels:${empreinte.slice(0, 24)}:${minute}`)) > APPELS_PAR_MINUTE)
        throw new Refus(429, 'trop-vite');
}

const signer = (texte) => createHmac('sha256', cleSecrete()).update(texte).digest('base64url');

export function creerJeton(maintenant = Date.now()) {
    const contenu = `${maintenant}.${randomUUID()}`;
    return `${contenu}.${signer(contenu)}`;
}

/** @returns {{ id: string }} si le jeton est signé, récent et compatible avec le score */
export function verifierJeton(jeton, score, maintenant = Date.now()) {
    const [debut, id, signature] = String(jeton).split('.');
    const attendue = Buffer.from(signer(`${debut}.${id}`));
    const recue = Buffer.from(signature ?? '');
    if (attendue.length !== recue.length || !timingSafeEqual(attendue, recue))
        throw new Refus(400, 'jeton');
    const duree = maintenant - Number(debut);
    if (duree > DUREE_JETON_MS) throw new Refus(400, 'expire');
    if (duree < score * SECONDES_PAR_POINT * 1000) throw new Refus(400, 'score');
    return { id };
}

export function lireScore(valeur) {
    if (!Number.isInteger(valeur) || valeur < 1 || valeur > SCORE_MAX)
        throw new Refus(400, 'score');
    return valeur;
}

export function lireNom(valeur) {
    const nom = String(valeur ?? '')
        .normalize('NFKC')
        .replace(/\s+/g, ' ')
        .trim();
    if (!/^[\p{L}\p{N} _.-]{2,12}$/u.test(nom)) throw new Refus(400, 'nom');
    const lettres = nom
        .toLowerCase()
        .normalize('NFD')
        .replace(/[013457]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[c])
        .replace(/[^a-z]/g, '');
    if (INTERDITS.test(lettres)) throw new Refus(400, 'nom');
    return nom;
}

/** « Zoé », « zoe » et « ZOE » sont le même pseudo. */
export const pseudoReserve = (nom) => nom.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** La clé reste dans le navigateur du joueur ; on ne garde que son empreinte. */
export function lireProprietaire(cle) {
    if (!/^[\w-]{16,64}$/.test(String(cle ?? ''))) throw new Refus(400, 'cle');
    return signer(`joueur:${cle}`);
}

/** Le jour vient du joueur : accepté à un jour près, à cause des fuseaux horaires. */
function lireJour(jour, maintenant) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) throw new Refus(400, 'tableau');
    const ecart = Math.abs(Date.parse(`${jour}T12:00:00Z`) - maintenant);
    if (!(ecart <= 36 * 3600 * 1000)) throw new Refus(400, 'tableau');
    return jour;
}

/** Clé du tableau : `classique:normal`, `hardcore:hard:boulonbat` ou `defi:2026-12-23:easy`. */
export function lireTableau({ mode, difficulte, jour, perso }, maintenant = Date.now()) {
    if (!DIFFICULTES.includes(difficulte)) throw new Refus(400, 'tableau');
    if (mode === 'defi') return `defi:${lireJour(jour, maintenant)}:${difficulte}`;
    if (perso !== undefined && !PERSOS.includes(perso)) throw new Refus(400, 'tableau');
    if (mode === 'classique' || mode === 'hardcore')
        return [mode, difficulte, ...(perso ? [perso] : [])].join(':');
    throw new Refus(400, 'tableau');
}
