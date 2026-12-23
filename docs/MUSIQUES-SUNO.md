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

## Les mondes de l'aventure

Une piste par monde, facultative : dépose `monde-<nom>.mp3` et le jeu la prend ; sinon il garde les pistes communes. Les boss gardent `hardcore`. Prépare-les comme les autres, avec `npm run musiques`.

Paroles, pour toutes :

```text
[Main Riff]
[Lead Theme]
[Main Riff]
[Heavy Groove]
[Lead Theme]
[Main Riff]
```

Exclure, pour toutes : `vocals, choir, ballad, slow intro, fade out, reverb wash`

### `monde-riffbec` — guitare, salle de concert

```text
Instrumental heavy metal, 150 BPM, 4/4, live concert energy, one huge singalong guitar riff, crowd-ready stomps, raw amp crunch, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-boulonbat` — batterie, usine

```text
Instrumental industrial metal, 128 BPM, 4/4, drums lead everything, anvil hits, steel pipes, conveyor-belt rhythm, sparse single-note guitar chugs, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-escarbille` — feu de scène, volcan

```text
Instrumental melodic thrash metal, 160 BPM, 4/4, fast tremolo guitars rising like flames, crackling percussion, hot distorted lead that climbs then glides down, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-hurlotte` — chant, forêt gelée

```text
Instrumental atmospheric black metal, bright and playful, 145 BPM, 4/4, cold tremolo riff, icy bell synth, howling wind texture, sudden gusts of double kick, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-grondin` — basse, épave

```text
Instrumental sludge doom metal, 100 BPM, 4/4, huge slow distorted bass riff leads, underwater filtered drums, bubbles, sonar pings on the beat, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-orguepe` — claviers, cathédrale

```text
Instrumental symphonic metal, 140 BPM, 4/4, pipe organ plays the main riff with zigzag arpeggios, guitars follow the organ, baroque fugue answers, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-theremite` — thérémine, laboratoire

```text
Instrumental sci-fi synth metal, 135 BPM, 4/4, theremin lead sliding between notes, electric zaps, bubbling synth sequencer, tight staccato guitars, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-accordillo` — accordéon, désert

```text
Instrumental folk metal, 155 BPM, 4/4, accordion plays a bouncy riff over galloping guitars, desert western feel, hand claps, castanets, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-xylofaon` — xylophone, clairière

```text
Instrumental playful progressive metal, 150 BPM, 4/4, xylophone and marimba lead in ascending scales, light crunchy guitars, sunny forest mood, nimble drums, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-cornemouette` — cornemuse, falaise

```text
Instrumental celtic folk metal, 140 BPM, 4/4, bagpipes lead a wide heroic theme, marching snare, sea wind, powerful open chords, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-contrebasset` — contrebasse, opéra

```text
Instrumental avant-garde theatrical metal, 132 BPM, 4/4, bowed and plucked double bass lead, theatrical string stabs, sneaky quiet bars then heavy hits, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-metrognome` — tempo, horloge

```text
Instrumental djent, mechanical, 120 BPM, 4/4, clock ticking as the hi-hat, strict mechanical riff, woodblock tick-tock, bells every 4 bars, precise stops, one short catchy motif repeated every 4 bars, steady energy from the first beat, seamless loop, light 8-bit arcade accents, dry modern mix, clear low end
```

### `monde-final` — le Silence

Les douze instruments se relaient, comme les personnages.

```text
Instrumental epic industrial metal, 165 BPM, 4/4, drop A 8-string guitars, relentless drums, sudden one-beat silences that cut the music and slam back in, lead passed between organ, accordion, bagpipes, xylophone, theremin and double bass, dramatic, triumphant, maximum intensity from the first beat, dry aggressive mix, clear low end
```
