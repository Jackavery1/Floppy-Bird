/** Quels films précèdent une épreuve. Règles seulement, sans affichage. */

/**
 * Le personnage se présente en arrivant dans son monde, le boss débarque avant son premier combat,
 * et l'affiche du duel ouvre chaque combat.
 * @param {import('./niveaux.js').Niveau} niveau
 * @param {{ films: readonly string[] }} progression
 * @returns {string[]}
 */
export function filmsAvant({ id, type, monde }, { films }) {
    const nouveau = (film) => !films.includes(film);
    if (type === 'boss') {
        const debarque = `defi-${id}`;
        return [...(nouveau(debarque) ? [debarque] : []), `duel-${id}`];
    }
    const arrivee = `arrivee-${monde}`;
    return id === `${monde}-1` && nouveau(arrivee) ? [arrivee] : [];
}

/** Films déjà vus, dans l'ordre de l'histoire. `[film, monde, moment]` */
export function filmsVus(niveaux, { films, gagnes }) {
    return niveaux.flatMap(({ id, type, monde, relais }) => {
        if (type !== 'boss') {
            const vu = films.includes(`arrivee-${monde}`) || gagnes.includes(id);
            return [
                ...(id === `${monde}-1` && vu ? [[`arrivee-${monde}`, monde, 'arrivee']] : []),
                ...(monde === 'maestro' && gagnes.includes(id) ? [[id, monde, 'victoire']] : []),
            ];
        }
        const qui = relais ? 'final' : monde;
        return [
            ...(films.includes(`defi-${id}`) || gagnes.includes(id)
                ? [[`defi-${id}`, qui, 'defi']]
                : []),
            ...(gagnes.includes(id) ? [[id, qui, 'victoire']] : []),
        ];
    });
}
