/** Les annonces de l'aventure, et quelques mots sous un portrait. */
import { t } from '../i18n.js';
import { OPENED_BY } from '../unlocks.js';

/** Ce que l'histoire ouvre dans le menu. */
export const ANNONCES = {
    [OPENED_BY.endless]: t(
        'La partie libre est ouverte : vole sans fin avec tes personnages et bats ton record. Elle t’attend au menu.'
    ),
    [OPENED_BY.daily]: t(
        'Le défi du jour est ouvert : un nouveau parcours chaque jour, dans la partie libre.'
    ),
};

/** Une phrase sous le portrait de ceux qui ne sont pas des héros jouables de l'histoire. @type {Record<string, string>} */
export const NOTES = {
    maestro: t('Il a appris à voler avec Floppy.'),
    final: t('Il garde Maestro.'),
    apaise: t('Il a retrouvé sa place entre les notes. Il rejoue pour le plaisir.'),
};
