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
npm run android:web && cd android && ./gradlew assembleDebug   # l'application Android
```

## Application Android

`android/` contient une petite application qui embarque tout le jeu : pas d'accès à Internet, aucune bibliothèque ajoutée. GitHub la fabrique à chaque envoi et l'essaie sur un téléphone virtuel (page « Actions », « Android », puis « application-android » en bas de la page) :

- `maestro-legacy-essai.apk` s'installe sur un téléphone pour essayer le jeu ;
- `maestro-legacy-non-signe.aab` est le format demandé par Google Play, à signer avec une clé à toi. `android/app/build.gradle` la lit dans `CLE_FICHIER`, `CLE_ALIAS` et `CLE_MOT_DE_PASSE`. **Cette clé ne va jamais dans le dépôt**, et la perdre empêche de mettre l'application à jour.

Le numéro de version vient de `package.json` : l'augmenter avant chaque dépôt.

`tests/store.test.js` vérifie la longueur des textes et la taille des images.

## Avant une vraie sortie

- **Musiques :** Suno ne permet l'usage commercial que des morceaux créés pendant un abonnement payant, même si l'on s'abonne ensuite. À vérifier pour chaque morceau : <https://help.suno.com/en/articles/2425729>
- **Nom :** des jeux VR s'appellent déjà « Maestro » et « Maestro VR ». Aucun « Maestro Legacy » trouvé, mais ce n'est pas une recherche de marque.
- **Licence :** le jeu est « tous droits réservés » depuis décembre 2026. Les copies prises avant restent sous licence MIT, et le code d'un dépôt public reste lisible par tous. Passer le dépôt en privé le cache, mais arrête GitHub Pages sur un compte gratuit.
- **Adresse :** le site s'appelle encore `Floppy-Bird`.
- **Google Play :**
  - l'application vise déjà Android 16 (API 36), comme demandé : <https://support.google.com/googleplay/android-developer/answer/11926878> ;
  - pour un compte personnel récent, douze testeurs pendant quatorze jours : <https://support.google.com/googleplay/android-developer/answer/14151465>.
