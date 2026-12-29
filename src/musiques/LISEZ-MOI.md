# Musiques du jeu

Dépose ici les fichiers prêts à jouer. Le jeu les détecte tout seul au prochain `npm run dev` ou `npm run build`.

| Fichier        | Moment                           |
| -------------- | -------------------------------- |
| `menu.mp3`     | Accueil, options, scores         |
| `histoire.mp3` | Moments graves des films         |
| `jeu.mp3`      | Partie classique et entraînement |
| `hardcore.mp3` | Mode hardcore                    |
| `defi.mp3`     | Défi du jour                     |

`monde-riffbec.mp3`, `monde-boulonbat.mp3`… : une piste par monde de l'aventure, `monde-boss.mp3` pour les boss, `monde-final.mp3` pour le Silence. Facultatif.

`fin-jeu.mp3`, `fin-hardcore.mp3` et `fin-defi.mp3` sont joués à la mort, puis `menu.mp3` accompagne l'écran de fin.

`boucles.json` donne la durée de chaque boucle, en secondes. Ce qui la précède dans le fichier est joué une seule fois.

`menu.mp3` et `histoire.mp3` se remplacent l'un l'autre. Autre fichier absent : `jeu.mp3` remplace `hardcore` et `defi`, sinon le jeu reste sans musique.

Prompts Suno et découpe des boucles : [`docs/MUSIQUES-SUNO.md`](../../docs/MUSIQUES-SUNO.md).
