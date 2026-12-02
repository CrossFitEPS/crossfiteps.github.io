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

- **Contrôles obligatoires après toute retouche d'animation** (demande de Gabin 01/12/2026 : « mains qui partent dans tous les sens, têtes qui traversent des tables ») : `npm test` (vérifie aussi que tête / buste / jambes ne traversent pas le matériel décoratif `deco`), `node tests/jitter.mjs id…` (aucun saut, flip ni tour), `node tests/slide.mjs id…` (aucun appui posé qui glisse > 10 mm/image, exercices sur place qui reviennent au départ), puis images en grand (`shot.mjs id profil 8` et `trois 8`).

## Comptes élèves et « Mon carnet de CrossFit » (02/12/2026)
- **Code PIN de 4 chiffres** pour tous, professeur compris (choix de Gabin 02/12/2026, après avertissement ; `supabase/crossfit-pin.sql`, relu par architect, installé). Verrouillage progressif : élève 5 échecs → 15 min, 10 → 1 h, 15 → 24 h ; professeur 3 → 1 h, 6 → 24 h ; + plafond sur 7 jours glissants (20 élève, 8 professeur) qu'une connexion réussie ne remet pas à 0. Boutons professeur « Débloquer » et « Nouveau code PIN ». Secours si le compte professeur est bloqué (éditeur SQL Supabase) : `update public.crossfit_comptes set echecs = 0, bloque_jusqua = null, echecs_7j = 0, echecs_7j_debut = null where admin;`. Les anciens comptes à mot de passe se connectent via « J’ai encore un ancien mot de passe ». Claude ne saisit JAMAIS un code ou un mot de passe à la place de Gabin (il le change lui-même : « Changer mon code PIN »).
- Inscription prénom + nom (= identifiant, normalisés) + code PIN ; session 12 h en sessionStorage (tablettes partagées), 30 jours seulement si « rester connecté » (jamais pour l'admin).
- Base : projet Supabase Road2Fit (`vvsmienmspftdzqykhnt`), tables `crossfit_comptes`, `crossfit_sessions`, `crossfit_pages` FERMÉES au public ; le site n'appelle que les fonctions `crossfit_*` de `supabase/crossfit-carnet.sql` (relu par architect le 02/12/2026, installé le 02/12/2026). Données d'élèves mineurs : jamais dans un brief de sous-agent ni dans le dépôt ; lecture seulement sur demande de Gabin.
- Admin : compte « Gabin Guyot » passé admin À LA MAIN après son inscription (`update public.crossfit_comptes set admin = true where cle = 'gabin|guyot';`). Espace professeur `#/admin` : liste, carnet d'un élève, vue d'une page pour toute la classe, nouveau mot de passe, suppression.
- **Ajouter une page de carnet** (« rajoute-moi une page avec ça ») : nouvelle entrée dans `js/data/carnet.js` (types de bloc : tableau avec colonnes exercice / niveau / rpe / pouls / texte, ou texte libre). Ne JAMAIS changer l'`id` d'une page publiée (les réponses y sont rangées). Limites serveur : 30 pages par élève, 8 ko par page.
- **Plusieurs élèves par tablette** (demande de Gabin 02/12/2026 : pas de Wi-Fi, partage de connexion → 10 tablettes, 5 élèves par tablette) : jusqu'à 6 comptes connectés en même temps (`groupe` dans sessionStorage), bandeau de prénoms pour passer d'un carnet à l'autre sans mot de passe, « Tout le monde se déconnecte » en fin de séance. Chaque enregistrement part au nom de l'élève de la page (jeton capturé), file d'attente qui réessaie toutes les 5 s si le réseau coupe. Serveur : 60 inscriptions / minute.
- **Fiche du groupe** (demande de Gabin 03/12/2026 : une seule tablette par groupe, remplir les fiches une par une est trop long) : `#/carnet/<page>/groupe` (`pageGroupe` dans `js/carnet.js`) = tous les élèves de la tablette sur un écran, construit AUTOMATIQUEMENT à partir de la page. Colonnes « communes » (par défaut `exercice` et `circuit`) : une case pour le groupe, recopiée chez chacun seulement si on la modifie là ; `commun: true / false` sur une colonne pour changer. Le reste (niveau, RPE, pouls, textes) : une ligne par élève. Rien n'est relié ENTRE les tablettes. **Chaque nouvelle page de séance doit marcher en individuel ET en groupe** : vérifier les deux écrans (1180×820 et 820×1180) et décider quelles colonnes sont communes.
- Pouls : on garde toujours le nombre tapé (bug du 02/12/2026 : tout ce qui dépassait 80 devenait 80) ; « 20+ » accepté (= plus de 80/min, valeurs refaites pour les 12 élèves touchés) ; avertissement au-dessus de 60 en 15 s. RPE = 10 boutons ; retoucher un niveau / RPE choisi l'enlève.
- Tout changement de paramètres d'une fonction SQL : `drop function` de l'ancienne signature avant de la recréer (sinon l'ancienne version reste appelable).

## Tablette d'abord
Le site sert surtout sur TABLETTE (choix de Gabin) : tester en 1180×820 et 820×1180, cibles tactiles ≥ 44 px (`@media (pointer: coarse)`), aucun défilement horizontal. Minuteur « Mon circuit » : plein écran à la hauteur exacte de l'écran (`100dvh`), bouton ✕ Arrêter en haut à droite, animation seule (sans barre de lecture) qui remplit sa case, en portrait animation au-dessus du temps.

## Publier
Avant chaque `git push` : `npm run version` (empreinte de chaque fichier JS / CSS dans `index.html`). Filet de sécurité : si `window.__gymReady` n'est pas posé après 5 s, la page propose « Recharger ».

## Aperçu local
Entrée `crossfiteps` de `Claude dump/.claude/launch.json` (serveur statique Python, port 5220).
