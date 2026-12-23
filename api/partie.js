import { creerJeton, limiter, proteger, repondre } from './_commun.js';

/** Début de partie : un jeton signé et daté, exigé pour publier un score. */
export function POST(requete) {
    return proteger(async () => {
        await limiter(requete);
        return repondre({ jeton: creerJeton() });
    });
}
