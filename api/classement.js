import {
    lireNom,
    lireProprietaire,
    lireScore,
    lireTableau,
    limiter,
    proteger,
    pseudoReserve,
    Refus,
    repondre,
    verifierJeton,
} from './_commun.js';
import { compter, lireTableauScores, publierScore, reserverPseudo } from './_stockage.js';

export function GET(requete) {
    return proteger(async () => {
        const parametres = Object.fromEntries(new URL(requete.url).searchParams);
        const tableau = lireTableau(parametres);
        return repondre(await lireTableauScores(tableau), {
            cache: 'public, s-maxage=10, stale-while-revalidate=60',
        });
    });
}

export function POST(requete) {
    return proteger(async () => {
        await limiter(requete);
        const corps = await requete.json().catch(() => null);
        if (!corps || typeof corps !== 'object') throw new Refus(400, 'corps');
        const tableau = lireTableau(corps);
        const score = lireScore(corps.score);
        const nom = lireNom(corps.nom);
        const proprietaire = lireProprietaire(corps.cle);
        const { id } = verifierJeton(corps.jeton, score);
        // Avant de compter la partie : on peut réessayer avec un autre pseudo.
        if (!(await reserverPseudo(pseudoReserve(nom), proprietaire)))
            throw new Refus(409, 'nom-pris');
        // Une partie, une publication.
        if ((await compter(`partie:${id}`, 7200)) > 1) throw new Refus(409, 'deja-publie');
        return repondre({ nom, ...(await publierScore(tableau, nom, score)) });
    });
}
