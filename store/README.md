# Préparation store

Une simulation : rien n'est publié. Tout est prêt à déposer, sauf les points de la dernière partie.

| Dossier | Contenu |
| --- | --- |
| `google-play/<langue>/` | Titre, descriptions, huit captures 1080 × 1920 |
| `google-play/banniere.png` | Bannière 1024 × 500 |
| `itch/` | Couverture 630 × 500, réglages de la page |
| `QUESTIONNAIRES.md` | Classification du contenu, sécurité des données |
| `paquets/` | Fabriqué à la demande, hors du dépôt : ZIP itch.io, bandes-annonces |

L'icône 512 × 512 est `public/icons/icon-512.png`.

```bash
npm run store:itch                       # le ZIP pour itch.io
npm run build && npm run store:visuels   # captures, bannière, couverture
npm run build && npm run store:film      # bandes-annonces (ffmpeg)
```

`tests/store.test.js` vérifie la longueur des textes et la taille des images.

## Avant une vraie sortie

- **Musiques :** Suno ne permet l'usage commercial que des morceaux créés pendant un abonnement payant, même si l'on s'abonne ensuite. À vérifier pour chaque morceau : <https://help.suno.com/en/articles/2425729>
- **Nom :** des jeux VR s'appellent déjà « Maestro » et « Maestro VR ». Aucun « Maestro Legacy » trouvé, mais ce n'est pas une recherche de marque.
- **Licence :** le dépôt est sous licence MIT, qui autorise tout le monde à réutiliser le jeu. À revoir avant de le vendre.
- **Adresse :** le site s'appelle encore `Floppy-Bird`.
- **Google Play :**
  - une application Android qui ouvre le site (Bubblewrap ou PWABuilder), non faite puisque le jeu reste web ;
  - Android 16 (API 36) au minimum : <https://support.google.com/googleplay/android-developer/answer/11926878> ;
  - pour un compte personnel récent, douze testeurs pendant quatorze jours : <https://support.google.com/googleplay/android-developer/answer/14151465>.
