/** Recommencer l'histoire sans rien perdre : l'aventure en cours est mise de côté. */
import { t } from '../i18n.js';
import { element, ouvrirFenetre } from './commandes.js';
import { totalEtoiles } from './etoiles.js';
import { changerAventure, nouvelleAventure } from './progression.js';

/** @param {any} progression @param {{ repartir: () => void }} suites @param {() => void} retour */
function demander(progression, { repartir }, retour) {
    const { autre } = progression;
    ouvrirFenetre({
        titre: t('Nouvelle aventure'),
        contenu: [
            element('p', {
                textContent: t(
                    'L’histoire reprend au tout début. Tes personnages, tes scores et tes trophées restent là.'
                ),
            }),
            element('p', {
                className: 'legacy-clin',
                textContent: autre
                    ? t(
                          'L’aventure en cours (★ {n}) prend la place de celle mise de côté (★ {m}), qui sera effacée.',
                          { n: totalEtoiles(progression), m: totalEtoiles(autre) }
                      )
                    : t('L’aventure en cours (★ {n}) est mise de côté : tu pourras la reprendre.', {
                          n: totalEtoiles(progression),
                      }),
            }),
        ],
        actions: [
            { texte: t('Annuler'), action: retour },
            {
                texte: t('Commencer'),
                action: () => {
                    nouvelleAventure();
                    repartir();
                },
            },
        ],
        onEchap: retour,
    });
}

/** Boutons à ajouter sous les mondes. @param {any} progression @param {any} suites @param {() => void} retour */
export function proposerAventures(progression, suites, retour) {
    const { gagnes, passees, autre } = progression;
    return [
        ...(gagnes.length || passees.length
            ? [
                  {
                      texte: t('Nouvelle aventure'),
                      action: () => demander(progression, suites, retour),
                  },
              ]
            : []),
        ...(autre
            ? [
                  {
                      texte: t('Reprendre l’autre aventure · ★ {n}', { n: totalEtoiles(autre) }),
                      action: () => {
                          changerAventure();
                          suites.repartir();
                      },
                  },
              ]
            : []),
    ];
}
