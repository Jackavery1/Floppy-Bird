# Musiques : prompts Suno et intégration

Quatre morceaux de métal industriel instrumental. Même accordage, même son de guitare et mêmes synthés partout : le menu est la même bête, au repos.

## Dans Suno

1. Ouvre le mode **Advanced** (ou **Custom**), active **Instrumental** si l'option est proposée.
2. Colle **Style**, puis **Paroles** (seulement des repères de structure), puis **Exclure** si le champ existe.
3. Génère 3 ou 4 versions. Garde celle dont la première seconde accroche déjà : le joueur l'entendra après chaque mort.
4. Pour les pistes suivantes, repars du son de `jeu` si Suno te propose de réutiliser un morceau : la cohérence sera meilleure.

### 1. `jeu` — partie classique et entraînement

Style :

```text
Instrumental industrial metal, 150 BPM, 4/4, drop A 8-string guitars, tight palm-muted chugs, one short memorable riff repeated every 4 bars with a small variation on the 4th, punchy kick locked to the guitar, crisp snare on 2 and 4, distorted synth bass doubling the riff, light 8-bit arcade square-wave accents, driving, confident, hypnotic, steady energy from the first beat, dry modern mix, wide guitars, clear low end
```

Paroles :

```text
[Main Riff]
[Main Riff Variation]
[Heavy Groove]
[Main Riff]
[Heavy Groove Variation]
[Main Riff]
```

Exclure : `vocals, choir, guitar solo, acoustic, ballad, slow intro, fade out, reverb wash`

### 2. `hardcore` — mode hardcore

Style :

```text
Instrumental extreme industrial metal, 170 BPM, 4/4, drop A 8-string guitars, relentless double kick, syncopated machine-gun riffs, dissonant high guitar stabs, distorted synth bass, glitch percussion, alarm-like square-wave synth hook repeated every 4 bars, urgent, dangerous, maximum adrenaline, full intensity from the first beat, dry aggressive mix, clear low end
```

Paroles :

```text
[Main Riff]
[Double Kick Assault]
[Main Riff]
[Breakdown Groove]
[Double Kick Assault]
[Main Riff]
```

Exclure : `vocals, choir, guitar solo, clean guitar, ballad, slow intro, fade out, reverb wash`

### 3. `defi` — défi du jour

Style :

```text
Instrumental groove industrial metal, 140 BPM, 4/4, half-time feel, drop A 8-string guitars, bouncy swaggering riff with call and response every 2 bars, funky distorted synth bass, syncopated hi-hats, big snare, playful 8-bit arcade lead answering the guitars, mischievous, cocky, headbanging, steady energy from the first beat, dry modern mix, clear low end
```

Paroles :

```text
[Groove Riff]
[Arcade Lead Answer]
[Groove Riff]
[Heavy Bounce]
[Arcade Lead Answer]
[Groove Riff]
```

Exclure : `vocals, choir, guitar solo, ballad, slow intro, fade out, reverb wash`

### 4. `menu` — menu, options, scores, skins

Style :

```text
Instrumental dark industrial ambient metal, 90 BPM, 4/4, slow ominous clean guitar arpeggio in A minor repeated every 4 bars, deep pulsing synth bass, distant drop A distorted guitar swells, sparse mechanical percussion, soft 8-bit square-wave echo of the melody, brooding, tense, calm before the storm, constant moderate energy, spacious but dry mix
```

Paroles :

```text
[Clean Arpeggio]
[Low Pulse]
[Clean Arpeggio]
[Distant Guitars]
[Clean Arpeggio]
```

Exclure : `vocals, choir, blast beat, drop, climax, guitar solo, fade out`

## Dans le jeu

1. Télécharge chaque morceau et range-le dans `musiques-brutes/` sous le nom exact : `jeu`, `hardcore`, `defi` ou `menu` (MP3 ou WAV).
2. Ouvre `scripts/musiques.json` et règle chaque piste :
   - `debut` : seconde où commence la boucle ;
   - `bpm` : tempo réel, que Suno respecte rarement au chiffre près. Mesure-le, sinon la boucle boitera ;
   - `mesures` : longueur de la boucle ;
   - `intro` : avec `true`, la partie démarre au tout début du morceau, puis tourne sur la boucle ;
   - `fin` : passage joué à la mort (`debut` et `duree` en secondes). Ici, la vraie conclusion de chaque morceau.
3. Lance `npm run musiques` (ffmpeg nécessaire). Le volume est égalisé, la boucle découpée et recollée, le MP3 écrit dans `src/musiques/`.
4. Lance `npm run dev` : la musique est là. L'option MUSIQUE passe de « bientôt » à ON.

| Piste | Tempo réel | Lecture | Poids |
| --- | --- | --- | --- |
| `menu` | 90 | boucle de 43 s | 0,7 Mo |
| `jeu` | 150 | 69 s d'introduction, puis boucle de 64 s | 2,1 Mo |
| `hardcore` | 174 | boucle de 55 s | 0,9 Mo |
| `defi` | 144 | 45 s d'introduction, puis boucle de 80 s | 2 Mo |

Tu peux ajouter les pistes une par une. Sans `hardcore` ou `defi`, le jeu utilise `jeu`.
Les musiques sont téléchargées à la première écoute, puis disponibles hors ligne.
