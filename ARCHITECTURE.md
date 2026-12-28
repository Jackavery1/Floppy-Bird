# Architecture - Maestro Legacy v2.0.0

## Vue d'ensemble

Maestro Legacy est un clone arcade 2D construit avec **Phaser 3** et **Vite**, déployé comme **PWA**.

```
┌─────────────────────────────────────────┐
│         Phaser 3 (Game Engine)          │
├─────────────────────────────────────────┤
│  Scenes      │  Physics  │  Input       │
│  (Game Loop) │ (Collide) │ (Keyboard)   │
├─────────────────────────────────────────┤
│  Vite (Build & Dev Server)              │
├─────────────────────────────────────────┤
│  PWA (Service Worker + Manifest)        │
└─────────────────────────────────────────┘
```

## Structure des fichiers

### Carte des modules (onboarding)

| Cluster | Entrées | Rôle |
|---------|---------|------|
| Bootstrap | `main.js`, `appBootstrap.js`, `phaserBootstrap.js` | Shell, Phaser, thème, viewport |
| Scène | `GameScene.js`, `scene*.js` | Boucle, flux, feedback, equity |
| Domaine | `bird.js`, `pipes*`, `round*`, `highScores.js`, `gapDifficulty.js` | Gameplay + scores |
| I/O | `storage.js`, `*Storage.js`, `storageKeys.js` | Persistence locale |
| UI | `uiIndex.js` → `src/ui/**` | Menu / HUD / game over / a11y |
| Media | `audio*.js`, `haptics.js`, `motion.js` | Bruitages, musique en boucle (`audioMusic.js`, fichiers `src/musiques/`, durée des boucles dans `boucles.json`), vibration, motion |
| Textes | `i18n.js`, `langues/` | Français dans le code, traductions par langue ; `t('texte français')` |
| Décor | `skyThemes.js`, `renderScale.js`, `adaptiveResolution.js` | Ciel qui change tous les 15 points, netteté sur écrans denses, résolution baissée si l’appareil ne suit pas |
| Page | `autoPause.js`, `resumeCountdown.js`, `shareScore.js`, `friendChallenge.js` | Pause en arrière-plan, décompte de reprise, partage du score, défi entre amis lu dans l'adresse |
| Classement mondial | `classement/service.js`, `classement/publication.js`, `api/` | Jeton signé au départ, publication ; masqué si `VITE_CLASSEMENT` est vide |
| Fenêtres HTML | `fenetres/scores.js`, `fenetres/persos.js`, `persos.js` | Scores de l'appareil et du monde ensemble, choix du personnage ; chargées à la demande |
| PWA | `pwaInstall.js`, `public/*`, VitePWA | Install, offline, manifest |
| Tests | `tests/`, `e2e/` | Vitest / Playwright |

```
src/
├── main.js                    # Point d'entrée
├── gameState.js               # État global du jeu
├── config.js                  # Configuration (résolution, physics, etc)
├── designTokens.js            # Design tokens (couleurs, polices)
├── viewport.js                # Letterbox 288×512 + safe-area insets
├── appBootstrap.js            # Bootstrap shell (resize canvas, a11y, thème)
├── utils.js                   # Utilités (random, lerp, etc)
│
├── Game Loop
├── sceneBootstrap.js          # Initialisation Phaser
├── sceneSetup.js              # Setup initial
├── sceneRound.js              # Boucle principale de jeu
├── sceneDeath.js              # Gestion de la mort
├── sceneFeedback.js           # Feedback (particules, shake, etc)
├── sceneInput.js              # Gestion des inputs
├── sceneFlow.js               # Transitions entre scènes
├── sceneMenuSync.js           # Port scène → menu (sans import uiMenu depuis le flux)
├── sceneA11ySync.js           # Port scène → accessibilité DOM
│
├── Game Objects
├── bird.js                    # Physique et animation de l'oiseau
├── pipes.js                   # Génération et collision des tuyaux
├── pipeSpawn.js               # Logique de spawn des tuyaux
├── pipeCollision.js           # Détection collision
├── pipeGaps.js                # Gestion des espaces entre tuyaux
│
├── Game State
├── roundState.js              # État de la manche en cours
├── roundScore.js              # Calcul du score
├── metaProgress.js            # Progression meta (records, etc)
├── storage.js                 # LocalStorage API
├── highScores.js              # API domaine records (UI/scène → pas d’I/O direct)
├── hardcoreUnlock.js          # Logique déverrouillage hardcore
│
├── UI (`src/ui/`)
│   ├── core/          # Façade UI, pause, bind scène
│   ├── menu/          # Accueil, options, scores, skins, défi
│   ├── hud/           # Score, bannières, tutoriel, toasts
│   ├── gameOver/      # Panneau fin (lazy via loader → chunk ui-gameover)
│   ├── a11y/          # Overlay DOM clavier / lecteurs d’écran
│   └── shared/        # Layout, depth, chrome GO, texte, toggles
├── uiIndex.js                 # Entrée publique UI
│
├── Media
├── haptics.js                 # Vibration (option persistée ; mute indépendant ; reduced-motion prioritaire)
├── audio.js                   # Gestion du son
├── motion.js                  # Animations (tweens, shake)
├── textures/                  # Sprites générés
│
└── PWA
    ├── public/shell-tokens.css  # Variables CSS shell (style.css + offline.html)
    ├── public/offline-page.css  # Styles page fallback offline
    ├── src/pwaInstall.js        # CTA « Installer l’appli » (beforeinstallprompt)
    └── (VitePWA : `globPatterns` + `globIgnores` tokens ; police jeu → `public/fonts/` partagée jeu + offline)
    └── (prod : `copy-phaser.mjs` + SRI sha384 ; CSP `script-src 'self'` via `public/boot-*.js` ;
         `style-src-elem 'self'` (CSS via `<link>` dans `index.html`, pas d’injection Vite) +
         `style-src-attr 'unsafe-inline'` pour letterbox / a11y positions ;
         thème jour/nuit via `data-theme` — pas de CSSOM dans `shellTheme.js`)

tests/
├── Unit tests (Vitest)
└── e2e/                       # Tests E2E (Playwright)
```

## Patterns & Conventions

### 1. Scenes (Phaser)

Chaque scene gère une responsabilité :

- `sceneBootstrap` : Initialisation
- `sceneRound` : Gameplay principal
- `sceneDeath` : Game over
- `sceneFeedback` : Effets visuels/sonores

### 2. State Management

- **gameState.js** : État global (difficulté, mode hardcore, etc)
- **roundState.js** : État de la manche courante
- **storage.js** : Persistance LocalStorage

### 3. Input Handling

- **sceneInput.js** : Normalization clavier/tactile
- **sceneJumpBuffer.js** : Buffer de saut (`requestJump` → `processJumpBuffer` → `bird.jump()`)
- **`src/ui/a11y/uiDomAccessibility.js`** : Accessibilité clavier (barrel bootstrap)

### 4. Physics

- **bird.js** : Gravity, velocity, flap
- **sceneCoyote.js** : Coyote time (tuyaux + plafond)
- **pipeCollision.js** : AABB collision detection
- **pipeGaps.js** : Gestion dynamique des espaces

### 5. Animations

- **motion.js** : `sceneTween()` pour toutes les animations
- Respecte `prefers-reduced-motion`
- Tweens chainés avec onComplete callbacks

### 6. UI Architecture

```
uiIndex.js → ui/core/ui.js (façade SceneContext)
├── menu/      # Accueil, options, scores, skins, défi
├── hud/       # Score, bannières, tutoriel, toasts
├── gameOver/  # Lazy via uiGameOverLoader → chunk ui-gameover
├── a11y/      # Overlay DOM clavier / lecteurs d’écran
└── shared/    # Layout, depth, chrome GO, texte
```

#### Contrat façade `UI` (`ui/core/ui.js`)

| Règle               | Détail                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Import**          | `import { UI } from './uiIndex.js'` en prod ; `ui/core/ui.js` réservé aux tests de façade                                               |
| **Responsabilité**  | État UI Phaser (menu/HUD/overlays) ; délégation via `uiFacadeBind.js`                                                                   |
| **Interdit**        | Physique, spawn, collision, persistance — rester dans `scene*`, `bird`, `*Storage`                                                      |
| **Extension**       | Implémenter sous `src/ui/**`, enregistrer dans `uiFacadeBind.js` si `scene.ui` doit l’appeler                                           |
| **Délégation**      | Méthodes via `bindUiFacade` (`UI_FACADE_METHODS`) — HUD/menu/panneaux/overlays GO ; `showGameOver(opts)` objet unique |
| **Cycles**          | `npm run cycles` (madge) en CI — garde-fou imports circulaires `src/`                                                                   |
| **Découpage build** | Chunk `ui` (menu/HUD/a11y + skins) ; chunk async `ui-gameover` (hors loader)                                                            |

Cibles tactiles menu : hauteur **48 px** (`MENU_SECONDARY_HIT` / `MIN_CTA_TOUCH`) pour SCORES / OPTIONS ; **44 px** (`MIN_TOUCH`) pour les autres secondaires ; **48 px** pour les CTA primaires (démarrer, sauter, rejouer, pause). Boutons rangée secondaire **100 px** de large (`menuBtnW`) pour les libellés **SCORES / OPTIONS** (`applyFittedLabel` dans `ui/menu/uiMenuPanel.js` et `uiMenuPanelController.js`). Raccourcis clavier desktop : panneau **OPTIONS → onglet COMMANDES** (`optionsControlRows` dans `device.js`, rendu par `uiMenuOptionsControls.js`).

#### Index modules `ui*`

Modules physiques sous `src/ui/{menu,hud,gameOver,a11y,shared,core}/` ; entrée publique `uiIndex.js` → `ui/core/` (pas de barrels domaine inutilisés).

| Module                                           | Rôle                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------- |
| `ui/core/ui.js` / `uiIndex.js`                   | Façade orchestration ; délégation via `uiFacadeBind.js`                |
| `ui/shared/uiLayout.js` / `uiLayoutConstants.js` | Grille, cibles tactiles, `FONT_SIZE_*`, `TOUCH_TARGETS`                |
| `ui/shared/uiDepth.js` / `uiText.js`             | Z-order Phaser, typo et labels adaptatifs                              |
| `ui/shared/uiGameOverChrome.js`                  | Frame + coins plaque (skeleton HUD + panneau GO)                       |
| `ui/menu/*`                                      | Menu principal, options, scores, skins, défi du jour                   |
| `ui/hud/*`                                       | Score, bannières, tutoriel, toasts                                     |
| `ui/core/uiPause.js`                             | Pause in-game (hors HUD)                                               |
| `ui/gameOver/*`                                  | Panneau game over (lazy via `uiGameOverLoader` → chunk `ui-gameover`)  |
| `ui/a11y/*`                                      | Overlay DOM clavier / lecteurs d'écran ; `bindUnifiedInteractiveFocus` |

#### Arbre modules `ui*` (vue rapide)

```
uiIndex.js → ui/core/ui.js (façade)
├── shared/   : layout, depth, text, chrome GO, toggles
├── menu/     : accueil, options, scores, skins, daily
├── hud/      : score, bannières, tutoriel, toasts
├── gameOver/ : lazy via uiGameOverLoader → chunk ui-gameover
└── a11y/     : overlay #a11y-controls, focus unifié
```

#### Cluster a11y — graphe d'imports (évite les cycles `madge`)

```
uiDomAccessibility.js              ← barrel (appBootstrap, tests)
├── uiDomAccessibilityLayer.js     ← overlay DOM #a11y-controls
├── uiDomAccessibilityControls.js  ← feuille : bindUnifiedInteractiveFocus, aria
├── uiDomAccessibilityMenuToggles.js ← toggles difficulté / modes (menu)
├── uiDomAccessibilityPanelFlows.js  ← panneau options
├── uiDomAccessibilityFlows.js     ← setup menu + game over
│   └── uiMenuOptionsTabs.js
│       └── uiMenuPanelChrome.js
├── uiDomAccessibilityFocusVisuals.js  ← focus canvas (menuStart, fermer panneaux, skins)
│   └── bindUnifiedInteractiveFocus au build pour le reste des contrôles

Règle : les modules UI Phaser (`uiMenu*`, `uiGameOver*`, `uiHud*`, `uiPause`), `sceneDeath` et
`sceneA11ySync` importent depuis les feuilles (`uiDomAccessibilityPanelFlows.js`,
`uiDomAccessibilityMenuToggles.js`, `uiDomAccessibilityControls.js`, `uiDomAccessibilityFlows.js`,
`uiDomAccessibilityLayer.js`), jamais depuis le barrel `uiDomAccessibility.js` (réservé à
`appBootstrap.js` et tests). Exception : `src/testSeam/uiSeam.js` importe `setupGameOverAccessibility`
depuis `uiDomAccessibilityFlows.js` (feuille), pas le barrel.

Panneaux menu : `uiMenuPanel.js` (visibilité, toggle, backdrop) + `uiMenuPanelController.js`
(controller + shell) + `uiMenuPanels.js`
(orchestration fermeture/rebuild). Overlays scène :
`sceneFlowOverlays.js`. Tokens shell : `shellTokenDefaults.js` (aligné `public/shell-tokens.css`).
Garde-fous CSS : `tests/cssShellClasses.test.js`, `tests/cssStaticPages.test.js`.
Seam debug mort : `getLastDeathMetrics()` (`metaSeam.js`) — `cause`, `elapsedMs`, `isEarlyDeath`, `beforeFirstPipe`.
```

#### GameScene — adaptateur Phaser

`GameScene.js` délègue volontairement vers `sceneFlow.js` / `sceneBeginRound.js` (`handlePrimaryAction`,
`togglePause`, `changeDifficulty`, etc.). C’est le point d’entrée Phaser requis par le moteur, pas un god-object
métier : la logique vit dans les modules `scene*`.

#### Contrat `SceneContext` (`src/sceneTypes.js`)

Contexte typé passé aux modules `scene*` (bird, pipes, round, ui, modes). Initialisé par `sceneContext.js` avant `create()`.

| Zone                         | Modules autorisés à muter                                               |
| ---------------------------- | ----------------------------------------------------------------------- |
| `state`, `difficulty`, modes | `sceneFlow.js`, `sceneBeginRound.js`, `sceneDeath.js`                   |
| `round.*`                    | `sceneRound.js`, `roundState.js`, `sceneDeath.js`, `sceneBeginRound.js` |
| `bird`, `pipes`, `ghost`     | entités + `sceneBootstrap.js`                                           |
| `ui`                         | façade `UI` uniquement — pas de physique ni storage direct              |

Détail complet des champs : JSDoc `@typedef SceneContext` dans `src/sceneTypes.js`.

## Data Flow

### Startup

```
main.js
  ↓
appBootstrap.js (Phaser init)
  ↓
sceneBootstrap.js (preload assets)
  ↓
sceneRound.js (gameState loaded)
  ↓
ui.js (menu affiché)
```

### Gameplay

```
Input (keyboard/touch)
  ↓
sceneInput.js (normalize)
  ↓
bird.jump() (update velocity)
  ↓
Physics engine (Phaser)
  ↓
pipeCollision.js (détect collision)
  ↓
sceneFeedback.js (effects)
  ↓
roundScore.js (update score)
  ↓
HUD (affichage)
```

### Death Flow

```
Collision detected
  ↓
sceneFeedback.playDeathImpactFeedback()
  ↓
sceneDeath.handleDeath()
  ↓
storage.saveRound()
  ↓
uiGameOver.buildGameOverUI()
  ↓
Menu principal (input restart/menu)
```

## Considérations performance

### Optimisation

- **Object Pooling** : Pipes réutilisés
- **Lazy Loading** : textures décor (`textures/decorPreload.js`, chunk Vite séparé) après fond/sol/oiseau ; skins additionnels au panneau skins
- **Code splitting** : chunk Vite `ui` (modules `src/ui/**` hors gameOver, + `src/skins/**` — le graphe eager menu↔skins interdisait un chunk `skins` séparé). Chunk async `ui-gameover` pour `src/ui/gameOver/**` sauf `uiGameOverLoader.js` (précharge via `import()`). Chrome skeleton partagé : `src/ui/shared/uiGameOverChrome.js`. Décor hors `textures/index.js` : `import('./textures/decorPreload.js')` depuis `GameScene`.
- **Shell jeu** : `shellGameState.js` (`partie-active`, `data-game-state`) + `shellViewport.js` (zoom menu ; pinch bloqué en partie tactile, zoom navigateur conservé sur desktop).
- **Canvas Rendering** : Phaser optimise le rendu
- **Event Delegation** : Minimal DOM updates

### Mémoire

- **Scene Cleanup** : Destroy() appelé sur transition
- **Event Listeners** : Unsubscribed on cleanup
- **Tweens** : Destroyed after completion

### Mode entraînement (`training.timeScale`)

Vitesse par défaut **80 %** (`training.timeScale: 0.8`), cyclable dans OPTIONS : `training.timeScaleSteps` `[0.6, 0.7, 0.8, 1]` (persisté `trainingStorage`). Appliqué via `resolveTrainingTimeScale` (`sceneBootstrap.js`) + Phaser `time.timeScale`. Couvert par tests unitaires, seam `getTrainingRuntime` / `cycleTrainingSpeed`, e2e `gameplay-equity`.

## Stratégie de tests

Détail des specs, viewports et commandes : [CONTRIBUTING.md](CONTRIBUTING.md). Seuils couverture : `vite.config.js`.

- **Unitaires** : gameplay, UI, storage, accessibilité
- **E2E** : navigation, clavier/touch, responsive, PWA offline
- **CI** : `check` → `e2e-smoke` (4 VP — **gate deploy**) + matrice e2e (**8** VP, signal) + lighthouse

## Implémentation accessibilité

### WCAG 2.1 Level AA (cible)

- **Keyboard Navigation** : 27 boutons DOM overlay + canvas (`role="application"`, `aria-labelledby="game-description"`)
- **Screen Readers** : `#ui-announcer`, labels ARIA, états `aria-pressed` / `aria-expanded` sur toggles
- **Color Contrast** : tokens testés AA sur fond nuit ; HUD jour compensé par contour noir (`designTokens.test.js`)
- **Motion** : `prefers-reduced-motion` respecté
- **Focus** : outline 2px ; `prefers-contrast: more` renforce focus et couleurs (`style.css`) ; feedback canvas via `uiDomAccessibilityFocusVisuals.js` + `bindUnifiedInteractiveFocus`

### Fichiers concernés

- `uiDomAccessibility*.js` : A11y layer
- `motion.js` : Animation control
- `style.css` + `public/shell-tokens.css` : Focus styles et tokens shell
- `index.html` : Landmarks, `#game-description` pour le canvas
- `src/appBootstrap.js` : `role="application"` + `aria-labelledby` sur le canvas Phaser

## Évolutivité

### Pérennisation

- **Architecture modulaire** : ajouts de features sans monolithe
- **Configuration** : centralisée dans `config.js`
- **Design tokens** : `src/designTokens.js`, `src/ui/shared/uiLayoutConstants.js`, `public/shell-tokens.css` + `style.css` (`data-theme` / `shellTheme.js` pour theme-color)
- **Couverture de tests** : seuils dans `vite.config.js` ; mesure bundle → [CONTRIBUTING.md](CONTRIBUTING.md) (`npm run measure`)

## Workflow de développement

Commandes : [README.md](README.md). Qualité / mesure bundle : [CONTRIBUTING.md](CONTRIBUTING.md).

## Dépendances & standards

Versions et rôles des packages : [package.json](package.json). Lint, format, tests, couverture et exclusions : [CONTRIBUTING.md](CONTRIBUTING.md) et [`AUDIT-EXCLUSIONS.md`](AUDIT-EXCLUSIONS.md). Accessibilité : Lighthouse a11y ≥ 90 (seuil CI).

---

Last updated: 2026-12-28

## Retour, manette et application Android

- `src/retour.js` : le bouton Retour du téléphone recule d'une étape. Dans le navigateur, il garde une étape d'avance dans l'historique ; dans l'application, Android l'appelle par `window.maestroRetour()`.
- `src/manette.js` : la manette passe par les mêmes touches et boutons que le clavier.
- `android/` : une seule activité, `JeuActivity.java`, lit le jeu copié par `npm run android:web`. `scripts/essai-android.mjs` l'essaie sur un téléphone branché ou un émulateur.

## Mode aventure

`src/adventure.js` endort `GameScene` et lance `LegacyScene`, chargée à la demande. Tout le reste vit dans `src/legacy/` :

| Fichier | Rôle |
| --- | --- |
| `vols.js` | Une façon de voler par personnage : c'est ici qu'on règle les sensations |
| `niveaux.js` | Les 12 mondes et 73 épreuves, sous forme de données (`niveauxSuite.js` : les niveaux 3 à 5) |
| `parcours.js` | Pose les obstacles et les notes, section par section ; courants, vitesse |
| `infini.js`, `libre.js` | La partie libre : parcours sans fin, puis score et record |
| `boss.js`, `lancers.js`, `attaques.js` | Les 13 boss, le départ de leurs attaques, puis leur course et leurs coups |
| `logique.js` | Règles sans affichage ni hasard, par pas de 1/60 s |
| `vue.js`, `vueParcours.js`, `vueAttaques.js`, `vueNoir.js`, `vueFin.js` | Affichent l'état, ne le modifient jamais ; `vueFin.js` montre la victoire ou la chute |
| `cinematiques.js`, `filmOutils.js`, `filmActeurs.js` | Lecteur de films, outils et acteurs communs ; positions calculées selon le temps |
| `filmOuverture.js`, `filmContexte.js` | Le début : le pays, le Silence, la faute de Maestro |
| `filmsPersonnages.js`, `filmsBoss.js` | Présentation des héros, arrivée des boss, affiches « contre » |
| `filmsPassage.js`, `filmsAmitie.js`, `filmFin.js` | Après les boss, la vie de la bande, la fin |
| `entrees.js`, `cinematheque.js` | Quel film précède une épreuve ; revoir les films |
| `ecoute.js` | Doigt, souris et clavier |
| `paroles.js` | Les annonces des modes ouverts |
| `ambianceSonore.js`, `sons.js` | Musique étouffée qui s'éclaircit avec l'épreuve, sons des événements |
| `bilans.js` | Fenêtres d'après l'épreuve, trophées de l'aventure |
| `etoiles.js` | Trois étoiles par épreuve, et le seuil qui ouvre le rappel de Maestro (`filmsRappel.js`) |
| `extras.js` | Fenêtres des trophées et du code de sauvegarde (`src/sauvegarde.js`) |
| `tournee.js` | La tournée des boss, ouverte après le Silence |
| `decompte.js` | Compte à rebours avant l'épreuve |
| `tutoriel.js` | Le premier vol : trois gestes, sans pouvoir perdre |
| `dessins.js`, `dessinRiffbec.js`, `dessinsBoss.js`, `dessinsAttaques.js`, `dessinsMurs.js`, `personnages.js`, `decors.js`, `obstacles.js`, `textures.js` | Pixels |
| `choix.js`, `commandes.js` | Choix du monde et de l'épreuve, boutons et fenêtres HTML |
| `progression.js` | Films vus, épreuves gagnées ou passées, notes |

Ajouter un monde demande un dessin, un décor, un obstacle, un vol, un boss, un film et une entrée dans `niveaux.js`. `tests/legacyLogique.test.js` cherche alors un trajet sans choc dans les trois difficultés : une épreuve infranchissable fait échouer les tests.

Un niveau peut enchaîner plusieurs `sections`, chacune avec ses règles : `blocs`, `deux` ouvertures, `melodie`, `balancement`, `pulsation`. Autour, `piege`, `courants`, `noir`, `elan` et `course` changent tout le niveau.

En partie libre, un « fantôme » vole en avance avec la même façon de voler ; les ouvertures se posent là où il passe, donc tout se franchit.

Chaque épreuve ouvre la suivante ; après quatre échecs, on peut la passer. Dix notes attrapées rendent un cœur perdu.

Dans un film, `sons` liste des sons et leur instant : un nom de `SOUND`, une note `[personnage, rang]` ou une action. `src/updateReload.js` recharge la page au menu quand une nouvelle version est en ligne.

La case « Cœurs infinis » (`aide` dans la progression) laisse suivre l'histoire sans échouer. `src/fenetreIsolee.js` empêche les clics et les touches d'une fenêtre HTML d'atteindre le jeu derrière elle : à appeler pour toute nouvelle fenêtre.

### Mode développeur

`?dev` dans l'adresse, ou `npm run dev` (`?dev=0` cache le bouton). Le bouton DEV ouvre `src/dev/panneau.js` : épreuve, scène de film, score de départ, cœurs infinis, vitesse, sauvegardes toutes faites (`src/dev/profils.js`). La vraie sauvegarde est mise de côté et se reprend d'un bouton. Aucun score n'est publié pendant ce temps.

### Ce que le menu propose

`src/unlocks.js` et `src/menuPage.js`. À la première visite : film, premier vol, puis « La répétition ». L'accueil montre l'aventure, les scores et les options. Larsen ouvre la partie libre, Marteau-Pilon le défi du jour. Un personnage rejoint la partie libre dès que son premier niveau est réussi, Maestro après la fin. Un joueur qui avait des parties avant l'aventure, ou qui arrive par le lien d'un ami, trouve tout ouvert.

### L'oiseau caché, Floppy

`src/hiddenBird.js` : Riffbec vole à la place du premier héros du jeu jusqu'à 50 points en partie libre, avec n'importe quel personnage (normal, difficile ou hardcore). L'oiseau et ses apparences arrivent alors ensemble. Les identifiants et les records enregistrés n'ont pas changé.
