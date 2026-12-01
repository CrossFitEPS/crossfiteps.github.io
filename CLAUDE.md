# CrossFit EPS — consignes du projet

Bibliothèque d'exercices de CrossFit (cross-training) pour les élèves de Gabin (professeur d'EPS), même principe que Gym EPS (`../GymEPS`) dont il reprend le moteur d'animation 3D. Site statique, sans étape de construction : HTML + CSS + modules JavaScript. Adresse prévue : https://crossfiteps.github.io/ (organisation GitHub « CrossFitEPS » à créer par Gabin, dépôt `CrossFitEPS/crossfiteps.github.io`, GitHub Pages depuis `main`, racine). Une publication = un `git push` sur `main`, toujours après accord de Gabin.

## Contenu (`js/data/exercices.js`)
- **3 axes** (choix de Gabin, 01/12/2026) : `cardio`, `renfo` (renforcement musculaire / musculation), `street` (gymnastique / street workout). Chaque exercice porte aussi une `zone` = une des 4 familles du référentiel (cardio, haut du corps, bas du corps, tronc).
- Sources : la séquence « Crossfit » de 2nde B dans Carnet EPS (cycle `c-2nde-b-a-2-cross-training`) et la fiche APSA académique CrossFit, champ 5 (académie de la Polynésie française, juin 2020) : standards du mouvement (départ / à atteindre / arrivée = critères de réussite), muscles, difficulté − / +, les 3 mobiles (performance, santé, convivialité).
- **Bibliothèque seulement, PAS de découpage par séance** (demande ferme de Gabin, 01/12/2026) : on ne range ni n'affiche les exercices par séance de la séquence.
- **Jamais de barre** (ni barre chargée, ni barre de traction) : charges = haltères, kettlebells, medicine balls ; body rows sous une table solide (choix de Gabin, 01/12/2026).
- `parametres` sur chaque fiche : tout ce qui peut varier pour rendre l'exercice plus facile (`moins`) ou plus difficile (`plus`) : charge, amplitude, tempo, appuis, durée, récupération… (demande de Gabin).
- `variantes` : niveaux − / = / + (cardio, renfo) ou 1 / 2 / 3 (street workout). `anim` absent = consigne seulement.

## Moteur d'animation (`js/engine/`, repris de Gym EPS)
- `skeleton.js` : squelette 3D, images clés (`keys`) cuites à 60 images/s par `bakeDef` :
  - au sol, le point le plus bas touche le sol ou le matériel et **ne glisse pas** ;
  - `plant: ['handR', 'handL', 'footR', 'footL']` = appuis fixés (cinématique inverse) ; `pinAir: ['handR', …]` dans la définition = l'appui garde sa hauteur (barre, mur) au lieu d'être posé sur le sol ;
  - `fly: distance` … `land: true` = vol balistique réel (gravité) de la clé d'appel à la clé de réception ; `drive: true` = déplacement piloté par le canal `x` (course) ;
  - matériel (`props`) : `{ k: 'box', x0, x1, z0, z1, h, y0?, color, solid?, deco? }` ou `wedge`, `mark` (repère au sol). `solid: false` = on ne peut pas s'y poser (mur) ; `deco: true` = objet que les mains saisissent (barre, plots) : ignoré par le contrôle de traversée. Placement automatique : `at` / `ref` / `dx` (voir `bakeDef`).
- `rope.js` : **corde à sauter** : `rope: [[t, angle], …]` dans la définition (0° = sous les pieds, 90° = derrière, 180° = au-dessus de la tête, 270° = devant ; l'angle augmente pour une corde vers l'avant). Dessinée entre les deux poignets, en 3D (`render3d.js`) et en 2D (`render.js`).
- `render3d.js` (three.js, rendu du site), `render.js` (2D, pour `dev.html`), `player.js` (lecteur : lecture en boucle, ×¼ ×½ ×1, vues profil / 3/4 / face / dessus, rotation au doigt, Décomposer, Trajet).

## Écrire une animation (`js/anims/`)
- `pose.js` : `K(t, pose)` angles relatifs ; `KW(t, pose)` angles VUS DE PROFIL (T buste, th cuisse, sn tibia, ar bras, fa avant-bras ; 0 = vers le bas / debout, + = vers l'avant) ; suffixes R / L ; `lean` = bascule du bassin ; `chain()`, `hold()`. Le personnage regarde vers +x.
- `blocks.js` : briques communes (debout `ST`, saut : `crouch`, `takeoff`, `landing`, course `runHurdle`).
- Un fichier par axe : `cardio.js`, `renfo.js`, `street.js`, chacun exporte `DEFS = { identifiant: () => définition }` ; `index.js` les rassemble (+ ATR au mur repris de Gym EPS : `renversements.js`). Chaque identifiant utilisé dans les données doit exister.
- Exercices répétitifs : montrer 2 répétitions (3 pour les petits sauts), 3 à 7 s en tout ; le lecteur boucle.
- Contrôles : `npm test` (= `node tests/anims.test.mjs [id,id…]` : rien d'enfoncé de plus de 3 cm, aucune traversée du matériel, segments de longueur constante, animations manquantes). Appuis : `node tests/appuis.mjs id…` (hauteur en cm des fesses, mains, pieds, épaules à chaque phase ; appui au sol ≈ fesses 8, poignet 3, talon / orteils 2). Contrôle visuel : `node tests/shot.mjs id1,id2 [profil|trois|face|dessus] [n]` écrit une planche d'images PNG dans `tests/shots/` (Edge sans fenêtre), ou `dev.html?q=id1,id2&n=12&v=profil` dans le navigateur.

## Publier
Avant chaque `git push` : `npm run version` (empreinte de chaque fichier JS / CSS dans `index.html`). Filet de sécurité : si `window.__gymReady` n'est pas posé après 5 s, la page propose « Recharger ».

## Aperçu local
Entrée `crossfiteps` de `Claude dump/.claude/launch.json` (serveur statique Python, port 5220).
