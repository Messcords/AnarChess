# Design « Cour renversée » : écran de partie desktop

Source : `docs/design/BRIEF.md` et `docs/design/anarchess-plateau-claude-code.zip`
(tokens, `styleCase.ts`, `fixtures.ts`, pièces et Bouffon en SVG, maquettes).

## Mise à jour du 2026-12-07 : périmètre réduit

Demande : reprendre seulement la partie affichage de la maquette « Partie en cours »
(artefact Design du projet, identique à `reference/Partie-desktop.dc.html`), **sans les
pièges ni les autres événements pour l'instant**. Ce qui est fait dans le commit :

- Jetons (`assets/css/tokens.css`), `assets/css/base.css`, polices Google, pièces et
  Bouffon en SVG dans `public/`.
- `utils/caseStyle.ts` : nom et image d'une pièce, apparence d'une case (couleur,
  sélection, dernier coup, couleur des coordonnées, `aria-label`). Pas de piège, gel,
  mur ni anneau d'effet.
- `Board.vue` : même logique, nouveau rendu (cadre arlequin, point, anneau de prise,
  coin du dernier coup, coordonnées dans les cases, promotion restylée).
- `components/partie/` : `EcranJeu`, `EnTete` (logo, règle, numéro de tour,
  Réinitialiser), `Bouffon` (bulle d'accueil jusqu'au premier coup, sans minuteur),
  `BarreJoueur` (pastille « Au trait »), `CarteTour`, `JournalCoups` (liste des coups).
  `pages/index.vue` ne garde que l'état de la partie.

Reportés : page de démo `/dev/plateau`, fiches d'événement, journal des événements,
flèche, bulle d'événement, humeurs du Bouffon, Abandonner et Quitter, navigation au
clavier. Le reste de ce document décrit la cible complète.

## Mise à jour du 2026-12-08 : corrections après des tests de casse

Tests faits dans un navigateur automatisé (clics au hasard, inspecteur, tailles
d'écran). Corrigé, en HTML et CSS seulement :

- Mode contraste élevé (`forced-colors`) : le plateau garde ses couleurs
  (`forced-color-adjust: none`), sinon les cases et la sélection disparaissaient.
- Journal des coups : hauteur limitée avec défilement, et le dernier coup reste visible
  (`flex-direction: column-reverse`). Avant, 400 coups faisaient une page de 21 000 px.
- Petits écrans : coordonnées, coin du dernier coup et choix de promotion suivent la
  largeur du plateau (unités `cqi`). À 320 px, la promotion débordait du plateau.

Après la fusion de la PR #33 dans `dev` : `pages/index.vue` garde la logique réseau
(créer, rejoindre, synchroniser, réinitialiser) et rend `<PartieEcranJeu>`. Les
contrôles créer et rejoindre passent par un `<slot>` en haut du panneau de droite. En
ligne, le tour vient du serveur (`gameState.turn`).

Pas corrigé, car il faut du script : un plateau mal formé (`null`, code de pièce
inconnu) fait planter l'affichage pour de bon, Échap ne ferme pas la promotion, page 404
par défaut de Nuxt, 64 arrêts de Tab sur le plateau. Hors design : on peut prendre le
roi (pas d'échec ni de mat).

## Intention

Le plateau ressemble aujourd'hui à un chess.com. AnarChess va ajouter des événements
« de fou » sur le plateau (piège, gel, échange de pièces…) annoncés par un personnage,
le Bouffon. Il faut une interface qui porte cette identité et qui sait afficher ces
événements avant même qu'ils existent dans la logique de jeu.

## Périmètre choisi : option B

1. **Écran de jeu réel (`pages/index.vue`)** restylé avec la nouvelle direction, branché
   uniquement sur ce que le jeu sait déjà : plateau, coups légaux, roque, choix de
   promotion, tour par tour, réinitialisation.
2. **Page de démo `/dev/plateau`** qui montre les deux maquettes (écran 1 « partie en
   cours » et écran 2 « événement en cours ») avec les mêmes composants, nourris par
   `fixtures.ts`. Rien n'y est branché au jeu.

### Non-objectifs

- Aucune règle de jeu ne change : `utils/rules.ts`, `utils/chess.ts` et `utils/pieces.ts`
  ne sont pas modifiés.
- Pas de logique d'événements, pas de détection de réactions du Bouffon (roque, dame
  prise, 30 s sans coup…), pas de pièces prises calculées, pas d'abandon réel.
- Pas de navigation clavier (tabindex roulant, flèches, Entrée, Échap, touche J) :
  c'est du comportement, ce sera une autre branche.
- Pas de mobile (la page ne doit simplement rien casser quand elle rétrécit).
- Pas de back-end, pas de sons. README non modifiés.

### Anti-objectifs

- Inventer une API ou une logique de jeu pour « faire vivre » la démo.
- Réécrire la logique de `Board.vue` : elle marche et elle est testée.
- Recréer les états de case avec des classes CSS séparées (le brief l'interdit : les
  calques de `styleCase.ts` se combinent mal autrement).

## Contraintes

- Nuxt 4 / Vue 3, code dans `screens/app/`, tests dans `screens/test/` (Vitest).
- TDD. Code très simple : une étape par ligne, pas de `if (x) return y` sur une ligne,
  conditions longues découpées en booléens nommés, fonctions de 60 lignes maximum,
  commentaires seulement sur les fonctions difficiles.
- `make lint`, `make check` et `make audit` sans erreur ni avertissement avant chaque commit.
- Peu de commits, petits et empilés. Pas de `Co-Authored-By` (voir `AGENT.md`).
- Pas de nouvelle dépendance npm.

## Approches envisagées

1. **Retenue : `Board.vue` garde la logique, l'affichage passe par des composants
   d'affichage.** `Board.vue` calcule l'état de chaque case (sélection, déplacement,
   prise, dernier coup) et le donne à un composant `<PartiePlateau>` purement visuel.
   La page de démo donne au même `<PartiePlateau>` des états tirés des fixtures.
   Rien de ce qui marche n'est réécrit, et les deux écrans partagent le même rendu.
2. Nouveau plateau qui reprend la logique (ce que propose le brief) : écarté, on
   réécrirait la sélection, la promotion et leurs tests.
3. Seulement changer le CSS de `Board.vue` : écarté, impossible d'afficher les cases
   piégées, gelées, l'anneau d'effet ou la flèche de la démo.

## Décisions

### Branche et commits

Branche `feat/34-game-screen-design` (issue #34), créée depuis `feat/16-turn-order` (elle a besoin
de l'indicateur de tour et du choix de promotion). Environ 5 commits empilés, dans
l'ordre de travail du brief (§ 7) :

1. Jetons, polices, SVG, utilitaire d'apparence de case.
2. Plateau et cases en SVG dans `Board.vue`.
3. Composants du panneau, du Bouffon et de l'en-tête.
4. Mise en page du vrai écran de jeu.
5. Page de démo avec les deux maquettes (dont la flèche et la bulle d'événement).

### Fichiers

- `app/assets/css/tokens.css` : copie telle quelle du paquet. Déclaré dans
  `nuxt.config.ts > css`, avec un `app/assets/css/base.css` pour le `body`
  (fond `--encre`, police `--font-ui`, texte `--papier`, marge 0).
- Polices : `<link>` Google Fonts dans `nuxt.config.ts > app.head` (pas de module
  `@nuxt/fonts`, pour éviter une dépendance). Grenze Gotisch 600/800, Atkinson
  Hyperlegible 400/700/700 italique, JetBrains Mono 400/600.
- `public/pieces/*.svg` et `public/bouffon/*.svg` : copies du paquet.
- `app/utils/caseStyle.ts` : portage de `styleCase.ts` adapté aux types du projet
  (`Square`, `PieceCode` : `'wK'` donne `/pieces/wk.svg` et « roi blanc »), réécrit au
  format « code simple ». Fonction pure, testée.
- Les données de démo vont dans `app/fixtures/partie.ts` (hors des dossiers
  auto-importés, importées explicitement par la page de démo), avec les plateaux écrits
  directement en matrices 8 × 8 au lieu de FEN (pas de parseur à écrire).
- Composants dans `app/components/partie/` (préfixe automatique `Partie`) :
  `CaseEchiquier`, `Plateau`, `Fleche`, `BarreJoueur`, `CarteTour`, `FicheEvenement`,
  `JournalEvenements`, `BouffonArbitre`, `EnTete`, `IconeEvenement`.
  Chacun suit les mesures du brief (§ 3) et les maquettes de `reference/`.

### `Board.vue`

- Le script ne change que pour construire la liste d'états de case
  (`selectionnee`, `deplacement` = cible légale vide, `prise` = cible légale occupée,
  `dernierCoup` = départ et arrivée du dernier coup de `history`).
- Le template rend `<PartiePlateau>` dans le cadre arlequin, puis le panneau de
  promotion restylé (fond `--papier`, pièces en SVG, boutons de 44 px minimum).
- Les marqueurs utilisés par les tests restent sur les cases : `data-square`,
  `data-piece`, `aria-pressed`, classes `light`/`dark`/`selected`/`target`/`capture`
  et `coord-rank`/`coord-file` (ces classes ne portent plus de style, sauf les
  coordonnées). Les tests qui lisent un caractère Unicode (♔, ♘…) passent à
  `data-piece` ou au `alt` de l'image.

### Vrai écran de jeu (`pages/index.vue`)

*Choix du constructeur.* La PR #33 (`feat/plug-front-and-back`, d'un coéquipier) réécrit
aussi `pages/index.vue` (créer/rejoindre une partie, appels à l'API). Pour que celui qui
fusionne en second ait un petit conflit, toute la mise en page va dans un composant
`components/partie/EcranJeu.vue` (props : `board`, `history`, `turn` ; émissions :
`move`, `reset`). `pages/index.vue` ne garde que l'état et les gestionnaires, comme
aujourd'hui. Le formulaire créer/rejoindre de #33 n'est pas dessiné ici : c'est la
salle d'attente, hors périmètre du brief.

| Élément du brief | Ce qu'il affiche ici |
|---|---|
| En-tête | Logo, « Règle : Standard », « Tour N » (N = nombre de coups des Blancs + 1), bouton Réinitialiser. Pas d'Abandonner ni de Quitter (aucune logique derrière). |
| Bandeau arlequin | Oui. |
| Bouffon | Humeur `malicieux`. Bulle de réaction « Que la pagaille commence ! » au chargement et après Réinitialiser. Comme dans la maquette, une bulle de réaction n'a ni bouton Fermer ni barre de compte à rebours : elle se replie après 4 s ou au coup suivant. Avec `prefers-reduced-motion`, elle reste jusqu'au coup suivant. |
| Barres joueur | « Noirs » en haut, « Blancs » en bas, pastille « Au trait » selon `turn`, statut « Attend son tour » sinon. Pas de pièces prises. |
| Carte de tour | « Au tour des Blancs » / « Au tour des Noirs » (garde `data-testid="turn"`). |
| Événements en cours | Section masquée tant qu'il n'y a aucun événement. |
| Journal | Onglet Événements : une seule entrée « Début de partie ». Onglet Coups : la liste des coups de `history` (`e2 → e4`). |

### Page de démo (`pages/dev/plateau.vue`)

- Deux onglets « Écran 1 » et « Écran 2 » qui basculent entre `partieEnCours` et
  `evenementEnCours`.
- Tout ce que montrent les maquettes : cases piégées, gelées, losange, anneau d'effet,
  pastilles, flèche double d1 ↔ d8, fiches d'événement, journal avec l'entrée
  « Nouveau », bulle d'événement avec compte à rebours, boutons Abandonner (avec
  confirmation `window.confirm`, sans autre effet) et Quitter (sans effet).
- La bulle d'événement de l'écran 2 suit le brief (repli après 4 s, pause au survol et
  au focus, bouton Fermer). Cliquer de nouveau sur l'onglet d'un écran la fait
  réapparaître, pour pouvoir comparer avec la maquette.
- Accessible seulement en développement : la page renvoie une 404 quand
  `import.meta.dev` est faux.

### Accessibilité retenue

Contrastes, `aria-label` des cases (venant de `caseStyle.ts`), `role="status"` et
`aria-live="polite"` pour la carte de tour et la bulle, cibles de 44 px,
`prefers-reduced-motion` (pas de compte à rebours animé : la bulle reste jusqu'à la
fermeture). Le contour de focus natif des cases est gardé tant que la navigation
clavier n'est pas faite.

## Laissé au constructeur

- Le détail des tests de chaque composant (au moins : rendu des marqueurs de case,
  libellés, pastille « Au trait », onglets du journal, repli de la bulle).
- Le découpage exact des commits si un commit devient trop gros.
- Les valeurs CSS non précisées par le brief : les reprendre des maquettes `reference/`.
