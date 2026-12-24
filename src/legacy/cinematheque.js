/** Revoir les films déjà vus, dans l'ordre de l'histoire. */
import { t } from '../i18n.js';
import { ouvrirFenetre } from './commandes.js';
import { filmsVus } from './entrees.js';
import { EPREUVES, ficheDe, NIVEAUX } from './niveaux.js';

const BOSS = Object.fromEntries(
    NIVEAUX.filter(({ type }) => type === 'boss').map(({ monde, relais, titre }) => [
        relais ? 'final' : monde,
        titre,
    ])
);

const TITRES = {
    arrivee: (monde) =>
        monde === 'maestro' ? t('Le rappel') : t('{nom} se présente', { nom: ficheDe(monde).nom }),
    defi: (monde) => t('{boss} débarque', { boss: BOSS[monde] }),
    victoire: (monde) =>
        monde === 'final'
            ? t('La fin de l’histoire')
            : monde === 'maestro'
              ? t('Le salut de Maestro')
              : t('Après {boss}', { boss: BOSS[monde] }),
};

/** @param {any} progression @param {{ revoir: (film: string) => void }} suites @param {() => void} retour */
export function choisirFilm(progression, suites, retour) {
    ouvrirFenetre({
        titre: t('Les films'),
        actions: [
            { texte: t('Le début de l’histoire'), action: () => suites.revoir('ouverture') },
            ...filmsVus(EPREUVES, progression).map(([film, monde, moment]) => ({
                texte: TITRES[moment](monde),
                action: () => suites.revoir(film),
            })),
            { texte: t('Retour'), action: retour },
        ],
        onEchap: retour,
    });
}
