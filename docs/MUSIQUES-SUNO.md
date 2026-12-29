# Musiques : prompts Suno et intégration

Quinze morceaux à faire : l'accueil, douze mondes, les boss et le Silence. Quatre existent déjà, avec leurs prompts en fin de page.

## Réglages dans Suno

1. Passe en mode **Custom** (ou **Advanced**) et active **Instrumental**.
2. Prends le modèle **v6.1**, plus fidèle au texte que v6.1-wild ([Suno](https://suno.com/v6.1)).
3. Mets **Variety à 0**. Sinon, Suno réécrit ton style ([FAQ v6](https://help.suno.com/en/articles/13924481)).
4. Colle **Style** et **Exclure**. Si le champ des paroles reste ouvert, colle aussi cette structure :

```text
[Main Riff]
[Lead Theme]
[Main Riff]
[Groove Variation]
[Lead Theme]
[Main Riff]
```

5. Écoute les versions sur le site et télécharge seulement celle que tu gardes. L’offre Pro donne 20 téléchargements par mois ([Suno](https://help.suno.com/en/articles/13876865)) : assez pour les quinze.

Garde la version dont la mélodie te reste en tête après une seule écoute, et dont le niveau ne baisse pas en route.

> ⚠️ Pour vendre le jeu un jour, crée et télécharge les morceaux pendant un abonnement payant. Les téléchargements d’essai ne donnent pas de droit commercial ([Suno](https://help.suno.com/en/articles/13876865)).

## Accueil : plus lumineux

Trois versions du même fichier `menu`. Choisis-en une seule.

La musique actuelle ne disparaît pas : elle passe aux moments graves de l’histoire, sous le nom `histoire`.

### Accueil, version A : le festival se prépare

Fichier : `menu`. À essayer en premier.

Style :

```text
Instrumental uplifting melodic pop rock with small orchestra, 112 BPM, 4/4, D major, a short whistleable melody on glockenspiel answered by pizzicato strings, warm clean electric guitar arpeggios, bouncy bass, light drums with handclaps, soft 8-bit square-wave echoes of the melody, like musicians warming up at sunset before an open-air show, welcoming, playful, curious, a hint of adventure, medium energy from the first second, steady level, bright clean mix, no fade out
```

Exclure :

```text
vocals, choir, dark, ominous, sad, industrial, heavy distortion, dissonance, drop, guitar solo, slow intro, fade out
```

### Accueil, version B : la fanfare de Maestro

Fichier : `menu`. Plus fière et plus drôle, centrée sur le chef d’orchestre.

Style :

```text
Instrumental cheerful orchestral rock march, 120 BPM, 4/4, B-flat major, conductor taps his baton twice then the band starts, proud little theme on clarinet and trumpet, bouncing tuba, snare with brushes, crunchy electric guitar doubling the theme softly, playful woodwind replies, tiny 8-bit arcade sparkles, charming, slightly clumsy, heroic, storybook adventure, medium energy, steady level, warm clean mix, no fade out
```

Exclure :

```text
vocals, choir, dark, ominous, sad, epic trailer, heavy distortion, drop, guitar solo, fade out
```

### Accueil, version C : le feu de camp

Fichier : `menu`. La plus calme, si on reste longtemps dans les menus.

Style :

```text
Instrumental cozy folk rock with chiptune touches, 96 BPM, 4/4, G major, fingerpicked acoustic guitar loop, simple hummable melody on muted electric guitar, soft xylophone, upright bass, brushed drums, warm accordion pads, gentle 8-bit square-wave counter-melody, friends playing around a campfire under the stars, tender, hopeful, relaxed smile, constant gentle energy from the first second, intimate clean mix, no fade out
```

Exclure :

```text
vocals, choir, dark, ominous, melancholic, heavy distortion, drop, climax, guitar solo, fade out
```

## Les douze mondes

Chaque morceau met en avant l’instrument du personnage. Dans le jeu, il commence étouffé, puis s’éclaircit quand on avance.

### Riffbec : guitare, salle de concert

Fichier : `monde-riffbec`.

Style :

```text
Instrumental classic heavy metal, 150 BPM, 4/4, E minor, one huge singalong guitar riff, twin harmonized lead guitars, raw tube amp crunch, stomping kick, big snare on 2 and 4, driving picked bass, live club feeling, fists in the air, joyful, confident, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, dry punchy mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Boulonbat : batterie, usine

Fichier : `monde-boulonbat`.

Style :

```text
Instrumental industrial groove metal led by percussion, 128 BPM, 4/4, heavy tom patterns, anvil hits, steel pipes, piston hiss on the off-beat, conveyor-belt rhythm, sparse single-note low guitar chugs, gritty synth bass, a clanging metallic hook repeated every 4 bars, heavy but bouncy, stubborn, funny, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, dry tight mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb, melody pads
```

### Escarbille : feu de scène, volcan

Fichier : `monde-escarbille`.

Style :

```text
Instrumental melodic power metal, 160 BPM, 4/4, D minor, fast tremolo-picked guitars rising like flames, soaring lead that climbs then glides down, galloping bass, crackling fire percussion, flamenco handclaps, hot, glowing, daring, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, bright powerful mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Hurlotte : chant, forêt gelée

Fichier : `monde-hurlotte`. Elle est chanteuse : ici, un synthé tient le rôle de sa voix, sans paroles.

Style :

```text
Instrumental nordic symphonic metal, 145 BPM, 4/4, F-sharp minor, icy celesta and bell synth hook, a high owl-like synth lead with vocal-style vibrato, cold tremolo guitars, howling wind texture, sudden gusts of double kick, frosted strings, magical, brisk, sparkling, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, clear cold mix, clean low end
```

Exclure :

```text
lyrics, words, choir, growl, guitar solo, ballad, slow intro, fade out, lo-fi
```

### Grondin : basse, épave

Fichier : `monde-grondin`.

Style :

```text
Instrumental underwater stoner groove, 100 BPM, 4/4, C minor, huge fuzzy bass guitar plays the main riff, funky and lazy, round filtered drums, bubbles, sonar ping every 4 bars, shimmering chorus guitar, small wooden ship creaks, deep, mysterious but good-humoured, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, bass-forward mix, clear kick
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb, muddy mix
```

### Orguêpe : claviers, cathédrale

Fichier : `monde-orguepe`.

Style :

```text
Instrumental baroque metal, 140 BPM, 4/4, G minor, pipe organ plays zigzag arpeggios as the main hook, harpsichord replies, two-voice fugue passed between organ and guitar, tight palm-muted guitars, buzzing synth bass like a bee, precise drums, grand, clever, mischievous, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, clear detailed mix, short cathedral reverb on the organ only
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Thérémite : thérémine, laboratoire

Fichier : `monde-theremite`.

Style :

```text
Instrumental retro sci-fi synth rock, 135 BPM, 4/4, A minor, theremin lead sliding between long notes, bubbling analog sequencer, electric zaps in rhythm, staccato guitars, surf-rock drums, 1950s mad scientist movie mood with a modern punch, spooky, elastic, amusing, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, wide synths, dry drums, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Accordillo : accordéon, désert

Fichier : `monde-accordillo`.

Style :

```text
Instrumental tex-mex folk metal, 155 BPM, 4/4, A major to A minor, bouncy accordion riff over galloping distorted guitars, castanets and handclaps, twangy baritone guitar, tuba-like bass on 1 and 3, desert western chase, sunny, cheeky, rolling, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, dry warm mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Xylofaon : xylophone, clairière

Fichier : `monde-xylofaon`.

Style :

```text
Instrumental playful progressive rock, 150 BPM, 4/4, C major, xylophone and marimba play climbing scales one bar at a time, light crunchy guitar, flute replies, nimble drums, elastic bass, woodblocks, sunlit forest clearing, hopping, fresh, joyful, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, bright airy mix, clean low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb, dark, heavy distortion
```

### Cornemouette : cornemuse, falaise

Fichier : `monde-cornemouette`.

Style :

```text
Instrumental celtic punk rock, 140 BPM, 4/4, D mixolydian, bagpipes lead a wide heroic theme, tin whistle and fiddle answers, marching snare rolls, loud open power chords, stomping bass, sea wind and distant waves, brave, windy, homecoming sailors, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, wide lively mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Contrebasset : contrebasse, opéra

Fichier : `monde-contrebasset`.

Style :

```text
Instrumental dark cabaret swing metal, 132 BPM, 4/4 swung, G minor, plucked double bass carries the main riff, sneaky pizzicato strings, muted trumpet, bowed bass growls, sudden full-band stabs with distorted guitars, brushed snare then heavy hits, theatrical, elegant, sly, curtain-up drama, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, dry intimate mix, detailed double bass
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Métrognome : tempo, horloge

Fichier : `monde-metrognome`.

Style :

```text
Instrumental clockwork djent, 120 BPM, strict 4/4, E minor, ticking clock as the hi-hat, woodblock tick-tock, tight mechanical guitar riff with exact stops, music box melody, small bells every 4 bars, cuckoo-like two-note synth hook, precise drums locked to the grid, mechanical, hypnotic, whimsical, light 8-bit arcade accents, full energy from the first second, steady level, no build-up, no fade out, very dry precise mix, clear low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb, tempo change, rubato
```

## Les boss et le Silence

### Tous les boss

Fichier : `monde-boss`. Remplace `hardcore` pendant les combats de l’aventure. Le mode hardcore garde la sienne.

Style :

```text
Instrumental fast boss battle metal, 168 BPM, 4/4, C minor, menacing low brass and chugging guitars trade a four-note motif, urgent string ostinato, double kick bursts, timpani hits, alarm-like 8-bit arcade hook, big villain energy, dangerous but fun, theatrical, full energy from the first second, steady level, no build-up, no fade out, aggressive clear mix, tight low end
```

Exclure :

```text
vocals, choir, speech, guitar solo, ballad, slow intro, fade out, long reverb
```

### Le combat contre le Silence

Fichier : `monde-final`. Les douze instruments se relaient, comme les personnages.

Style :

```text
Instrumental epic orchestral metal finale, 165 BPM, 4/4, D minor turning to D major, relentless drums, drop A guitars, sudden one-beat silences where everything stops then slams back, the lead passes from guitar to organ, accordion, bagpipes, xylophone, theremin and double bass, tragic at first then triumphant, light 8-bit arcade accents, full energy from the first second, no build-up, no fade out, powerful clear mix
```

Exclure :

```text
vocals, choir, speech, ballad, slow intro, fade out, ambient
```

## Dans le jeu

1. Range chaque morceau dans `musiques-brutes/`, sous le nom indiqué plus haut (MP3, WAV, M4A ou FLAC).
2. Lance `npm run musiques` (ffmpeg nécessaire). Le tempo et la meilleure boucle sont trouvés tout seuls, le volume est égalisé et le MP3 écrit dans `src/musiques/`. Le début du morceau est joué une fois, puis la boucle tourne. Un nom inconnu est signalé.
3. Lance `npm run dev` : la musique est là.

Tu peux les ajouter un par un. Sans `menu`, l'accueil garde `histoire` ; sans piste à lui, un monde garde les pistes communes. Les musiques sont téléchargées à la première écoute, puis disponibles hors ligne.

### Corriger une boucle à la main

Ajoute la piste dans `scripts/musiques.json` : elle n'est alors plus analysée. Si tu remplaces plus tard ce morceau par un autre, retire sa ligne.

- `debut` : seconde où commence la boucle ;
- `bpm` et `mesures` : tempo réel et longueur de la boucle ;
- `intro` : avec `true`, le morceau démarre à son vrai début, puis tourne sur la boucle ;
- `fin` : passage joué à la mort (`debut` et `duree` en secondes).

| Piste      | Tempo réel | Lecture                                  | Poids  |
| ---------- | ---------- | ---------------------------------------- | ------ |
| `histoire` | 90         | boucle de 43 s                           | 0,7 Mo |
| `jeu`      | 150        | 69 s d'introduction, puis boucle de 64 s | 2,1 Mo |
| `hardcore` | 174        | boucle de 55 s                           | 0,9 Mo |
| `defi`     | 144        | 45 s d'introduction, puis boucle de 80 s | 2 Mo   |

## Les morceaux déjà faits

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

### 4. `histoire` — moments graves des films (l'accueil jusqu'au 29 décembre)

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
