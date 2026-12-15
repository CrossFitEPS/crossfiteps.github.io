// CrossFit EPS : bibliothèque d'exercices, rangés selon les 3 grands axes du CrossFit (choix de Gabin, 01/12/2026).
// Pas de découpage par séance (choix de Gabin) : seulement la bibliothèque.
// Sources : la séquence « Crossfit » de 2nde (Carnet EPS) et la fiche APSA académique CrossFit, champ 5 (Inspection
// pédagogique EPS, académie de la Polynésie française, juin 2020) : standards du mouvement, muscles sollicités, difficulté − / +.
// Matériel : poids du corps, bancs, tables, tapis, corde, plots, et charges SIMPLES (haltères, kettlebells, medicine balls).
// JAMAIS de barre (ni barre de musculation, ni barre de traction) : choix de Gabin.
//
// Chaque exercice : id, nom, axe, zone (les 4 familles du référentiel : cardio, haut du corps, bas du corps, tronc),
// contraction, ref (true = dans le référentiel), muscles, standards { depart, atteindre, arrivee } (= critères de réussite),
// consignes (comment faire), securite, erreur (erreur fréquente),
// parametres [{ p, moins, plus }] = ce qu'on peut faire varier pour rendre l'exercice plus facile (moins) ou plus difficile (plus),
// anim (animation du standard), variantes [{ niv: '−' | '=' | '+' | '1' | '2' | '3', nom, anim?, consigne, lien? }].

export const AXES = [
  {
    id: 'cardio', titre: 'Cardio', court: 'Cardio', couleur: '#f43f5e', ico: '❤️',
    resume: 'Faire monter le cœur et le souffle : sauts, corde, gammes de course, navettes. Effort sur tout le corps.',
  },
  {
    id: 'renfo', titre: 'Renforcement musculaire', court: 'Renforcement / musculation', couleur: '#f59e0b', ico: '💪',
    resume: 'Muscler le bas du corps et le tronc, au poids du corps ou avec une charge simple : haltère, kettlebell, medicine ball.',
  },
  {
    id: 'street', titre: 'Gymnastique / street workout', court: 'Gym / street workout', couleur: '#22d3ee', ico: '🤸',
    resume: 'Le poids du corps en 3 niveaux de progression : pompes, tirage sous une table, dips, appui tendu renversé, gainage.',
  },
];

export const ZONES = {
  cardio: { nom: 'Cardio', couleur: '#f43f5e' },
  haut: { nom: 'Haut du corps', couleur: '#a78bfa' },
  bas: { nom: 'Bas du corps', couleur: '#34d399' },
  tronc: { nom: 'Tronc', couleur: '#60a5fa' },
};

export const CONTRACTIONS = {
  dynamique: { nom: 'Dynamique', info: 'le muscle raccourcit puis s’allonge.' },
  isometrique: { nom: 'Isométrique', info: 'on tient la position sans bouger.' },
  pliometrique: { nom: 'Pliométrique', info: 'on saute ou on rebondit.' },
};

// Paramètres qui reviennent souvent (recopiés dans les fiches pour que chaque fiche se lise seule) : voir communs.js.
import { TEMPS, RECUP, RYTHME, TEMPO } from './communs.js';
import { RENFO_PLUS } from './ex-renfo-plus.js';
import { RENFO_BAS } from './ex-renfo-bas.js';
import { RENFO_ISO } from './ex-renfo-iso.js';
import { RENFO_PLIO_BAS } from './ex-renfo-plio-bas.js';
import { RENFO_PLIO_HAUT } from './ex-renfo-plio-haut.js';
import { STREET_PLUS } from './ex-street-plus.js';

export const EXERCICES = [
  // =============================================================== CARDIO
  {
    id: 'burpee', nom: 'Burpee', axe: 'cardio', zone: 'cardio', contraction: 'pliometrique', ref: true,
    muscles: ['Tout le corps'],
    standards: { depart: 'Debout.', atteindre: 'Allongé complètement au sol : poitrine et cuisses au sol.', arrivee: 'On finit par un saut, bras au-dessus de la tête.' },
    consignes: ['Poser les mains au sol, lancer les pieds en arrière.', 'Descendre jusqu’à s’allonger : poitrine et cuisses au sol.', 'Pousser sur les bras, ramener les pieds sous les mains.', 'Sauter en tendant le corps, bras au-dessus de la tête.'],
    securite: ['Réception souple sur l’avant des pieds, genoux dans l’axe des pieds.', 'Sur un tapis, rien autour (ni sac ni bouteille).'],
    erreur: 'Ne pas s’allonger complètement, ou oublier le saut final.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Saut final', moins: 'Pas de saut : on se relève', plus: 'Saut plus haut, genoux à la poitrine' },
      { p: 'Retour en planche', moins: 'Reculer et avancer les pieds l’un après l’autre', plus: 'Ajouter une pompe en bas' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball légère : on la pose au sol, on la lance en l’air au saut final' },
    ],
    anim: 'burpee',
    variantes: [
      { niv: '−', nom: 'Sans saut', anim: 'burpee-sans-saut', consigne: 'Reculer les pieds l’un après l’autre et finir debout, sans sauter.' },
      { niv: '=', nom: 'Standard', anim: 'burpee' },
      { niv: '+', nom: 'Avec pompe', anim: 'burpee-pompe', consigne: 'En bas, faire une vraie pompe gainée (pas de ventre posé) avant de revenir.' },
    ],
  },
  {
    id: 'mountain-climber', nom: 'Mountain climber', axe: 'cardio', zone: 'cardio', contraction: 'dynamique', ref: true,
    muscles: ['Tout le corps', 'Gainage', 'Fléchisseurs de hanche'],
    standards: { depart: 'En appui sur les mains, bras tendus, dos plat.', atteindre: 'Le genou passe devant la hanche.', arrivee: 'Retour de la jambe, on alterne.' },
    consignes: ['Mains sous les épaules, corps aligné.', 'Ramener un genou vers la poitrine, puis l’autre, comme si on courait.', 'Le bassin ne monte pas : on reste gainé.'],
    securite: ['Mains à plat, doigts écartés, poignets sous les épaules.'],
    erreur: 'Les fesses qui montent, le genou qui ne passe pas devant la hanche.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Rythme', moins: 'Un genou toutes les 2 s, pied posé à chaque fois', plus: 'Changer de jambe en sautant, le plus vite possible' },
      { p: 'Hauteur des mains', moins: 'Mains sur un banc (corps plus droit)', plus: 'Mains au sol' },
      { p: 'Direction du genou', moins: 'Genou vers la poitrine', plus: 'Genou vers le coude opposé (en croisant)' },
    ],
    anim: 'mountain-climber',
  },
  {
    id: 'jumping-jack', nom: 'Jumping jack', axe: 'cardio', zone: 'cardio', contraction: 'pliometrique', ref: true,
    muscles: ['Mollets', 'Épaules', 'Tout le corps'],
    standards: { depart: 'Debout, pieds joints, bras le long du corps.', atteindre: 'Bras et jambes écartés, mains au-dessus de la tête.', arrivee: 'Retour pieds joints, bras le long du corps.' },
    consignes: ['Sauter en écartant les pieds et en montant les bras sur les côtés jusqu’au-dessus de la tête.', 'Sauter de nouveau pour revenir pieds joints.', 'Rester sur l’avant des pieds.'],
    securite: ['Réceptions souples, genoux légèrement fléchis.'],
    erreur: 'Les bras qui ne montent pas jusqu’en haut.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Impact', moins: 'Sans saut : on écarte une jambe puis l’autre', plus: 'Sauts plus amples, en descendant un peu en squat' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Petits haltères légers dans les mains' },
    ],
    anim: 'jumping-jack',
  },
  {
    id: 'seal-jump', nom: 'Seal jump', axe: 'cardio', zone: 'cardio', contraction: 'pliometrique', ref: true,
    muscles: ['Mollets', 'Pectoraux', 'Épaules'],
    standards: { depart: 'Debout, pieds joints, bras tendus devant à l’horizontale.', atteindre: 'Bras et jambes écartés, bras à l’horizontale.', arrivee: 'Retour pieds joints, on claque les mains devant la poitrine.' },
    consignes: ['Comme un jumping jack, mais les bras restent à l’horizontale.', 'On ouvre les bras en écartant les jambes.', 'On claque les mains devant soi en revenant pieds joints.'],
    securite: ['Réceptions souples sur l’avant des pieds.'],
    erreur: 'Les bras qui tombent sous l’horizontale.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Impact', moins: 'Sans saut : on écarte une jambe puis l’autre', plus: 'Sauts plus amples et plus rapides' },
    ],
    anim: 'seal-jump',
  },
  {
    id: 'corde', nom: 'Corde à sauter', axe: 'cardio', zone: 'cardio', contraction: 'pliometrique',
    muscles: ['Mollets', 'Avant-bras', 'Épaules'],
    standards: { depart: 'Debout, corde derrière les talons, coudes près du corps.', atteindre: 'Petit saut sur l’avant des pieds quand la corde passe.', arrivee: 'On retombe sur l’avant des pieds, la corde continue.' },
    consignes: ['La corde tourne avec les poignets, pas avec les bras.', 'Petits sauts, à quelques centimètres du sol.', 'Regard devant, buste droit.'],
    securite: ['Espace dégagé autour de soi (au moins 2 m).', 'Corde réglée : les poignées arrivent aux aisselles quand on marche sur la corde.'],
    erreur: 'Sauter trop haut ou faire tourner la corde avec les bras.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Rythme', moins: 'Un saut à chaque tour, à son rythme', plus: 'Le plus de sauts possible en 30 s' },
      { p: 'Appuis', moins: 'Pieds joints', plus: 'Pas alterné, sur un pied, double rotation' },
      { p: 'Corde', moins: 'Sans corde : on fait le geste des poignets', plus: 'Corde plus rapide (plus fine)' },
    ],
    anim: 'corde',
    variantes: [
      { niv: '−', nom: 'Pieds joints', anim: 'corde', consigne: 'Un saut à chaque tour, à son rythme.' },
      { niv: '=', nom: 'Pas alterné', anim: 'corde-alterne', consigne: 'Comme en courant sur place : un pied, puis l’autre.' },
      { niv: '+', nom: 'Double rotation', anim: 'corde-double', consigne: 'La corde passe deux fois sous les pieds pendant un seul saut, plus haut.' },
    ],
  },
  {
    id: 'squat-jump', nom: 'Squat jump', axe: 'renfo', zone: 'bas', contraction: 'pliometrique', ref: true, // en renfo depuis le 15/12/2026 (Gabin)
    muscles: ['Quadriceps', 'Grands fessiers', 'Mollets (triceps sural)', 'Ischio-jambiers'],
    standards: { depart: 'Debout, pieds largeur d’épaules.', atteindre: 'Cuisses parallèles au sol, puis saut le plus haut possible.', arrivee: 'Réception souple, on redescend en squat.' },
    consignes: ['Descendre en squat, dos droit, bras en arrière.', 'Pousser fort et sauter en lançant les bras vers le haut.', 'Se réceptionner sur l’avant des pieds en amortissant.'],
    securite: ['Genoux dans l’axe des pieds à la réception, jamais vers l’intérieur.'],
    erreur: 'Réception jambes tendues ou genoux qui rentrent.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Hauteur du saut', moins: 'Petit saut, ou squat sans saut sur la pointe des pieds', plus: 'Saut le plus haut possible' },
      { p: 'Enchaînement', moins: 'On se stabilise entre deux sauts', plus: 'Sauts rebondis, sans pause' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball légère tenue contre la poitrine' },
    ],
    anim: 'squat-jump',
  },
  {
    // Demande de Gabin (02/12/2026) : différent du step-up du renforcement : jamais les 2 pieds sur le banc ;
    // pied droit sur le banc, on pousse, on saute, on CHANGE DE JAMBE EN L'AIR, on retombe pied gauche sur le banc
    // (amorti sur une jambe) et pied droit au sol, puis on recommence de l'autre côté.
    id: 'step-up-saute', nom: 'Step-up sauté', axe: 'cardio', zone: 'bas', contraction: 'pliometrique',
    muscles: ['Quadriceps', 'Fessiers', 'Mollets', 'Cœur et souffle'],
    standards: { depart: 'Un pied posé à plat sur un banc bas solide, l’autre au sol.', atteindre: 'Pousser sur le pied du banc, sauter et changer de jambe en l’air.', arrivee: 'Retomber avec l’autre pied sur le banc, en amortissant, et le premier pied au sol. Jamais les deux pieds sur le banc.' },
    consignes: ['Poser tout le pied sur le banc.', 'Pousser fort sur cette jambe, bras qui accompagnent comme en course.', 'En l’air, inverser les jambes : le pied du banc descend, l’autre monte.', 'Retomber pied à plat sur le banc, genou fléchi, pour amortir, puis repartir aussitôt : pied droit, pied gauche, pied droit…'],
    securite: ['Banc stable, qui ne glisse pas, collé contre un mur ou tenu.', 'Réception sur tout le pied, genou dans l’axe du pied.', 'Arrêter dès que l’appui devient imprécis (fatigue).'],
    erreur: 'Poser les deux pieds sur le banc, ou atterrir sur la pointe du pied au bord du banc.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Hauteur du banc', moins: 'Marche basse (20 cm)', plus: 'Banc plus haut (40 cm)' },
      { p: 'Saut', moins: 'Changer de pied sans vraiment décoller (pas alternés)', plus: 'Saut le plus haut possible avant de changer de jambe' },
      { p: 'Enchaînement', moins: 'Se stabiliser 2 s après chaque réception', plus: 'Sauts enchaînés sans pause' },
    ],
    anim: 'step-up-saute',
  },
  {
    id: 'gammes', nom: 'Gammes de course', axe: 'cardio', zone: 'cardio', contraction: 'dynamique',
    muscles: ['Quadriceps', 'Ischio-jambiers', 'Mollets'],
    standards: { depart: 'Debout derrière un plot.', atteindre: 'Montées de genoux à l’horizontale, talons aux fesses, pas chassés jusqu’au plot à 10 m.', arrivee: 'Arrivée au plot, retour en trottinant.' },
    consignes: ['Buste droit, appuis sur l’avant du pied.', 'Les bras accompagnent les jambes.', 'Aller de plus en plus vite si on se sent bien.'],
    securite: ['Sur la largeur du gymnase, loin des murs.'],
    erreur: 'Se pencher en arrière en montées de genoux.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Vitesse', moins: 'En marchant ou en trottinant', plus: 'Le plus vite possible' },
      { p: 'Distance', moins: '5 m entre les plots', plus: '15 à 20 m' },
      { p: 'Amplitude', moins: 'Genoux à mi-hauteur', plus: 'Cuisse à l’horizontale à chaque pas' },
    ],
    anim: 'montees-genoux',
    variantes: [
      { niv: '=', nom: 'Montées de genoux', anim: 'montees-genoux', consigne: 'La cuisse monte à l’horizontale à chaque pas.' },
      { niv: '=', nom: 'Talons-fesses', anim: 'talons-fesses', consigne: 'Le talon vient toucher la fesse à chaque pas.' },
      { niv: '=', nom: 'Pas chassés', anim: 'pas-chasses', consigne: 'De côté, les pieds se rapprochent sans se croiser.' },
    ],
  },
  {
    id: 'navette', nom: 'Course en navettes', axe: 'cardio', zone: 'cardio', contraction: 'dynamique',
    muscles: ['Jambes', 'Cœur et souffle'],
    standards: { depart: 'Derrière la ligne de départ.', atteindre: 'Toucher la ligne d’en face avec la main (10 m).', arrivee: 'Revenir toucher la ligne de départ.' },
    consignes: ['Courir vite, freiner en abaissant le bassin.', 'Toucher la ligne avec la main, faire demi-tour.', 'Repartir en poussant fort sur la jambe d’appui.'],
    securite: ['Lignes loin des murs. On ne se croise pas dans le même couloir.'],
    erreur: 'Ne pas toucher la ligne, ou tourner dans un grand virage.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Nombre d’allers-retours', moins: '3 allers-retours', plus: 'Le plus possible pendant le temps d’effort' },
      { p: 'Distance', moins: '5 m', plus: '10 à 20 m' },
      { p: 'Trajet', moins: 'Ligne droite', plus: 'Toucher la ligne avec le pied, puis avec la main au sol' },
      { p: 'Charge', moins: 'Rien dans les mains', plus: 'Medicine ball légère à transporter d’une ligne à l’autre' },
    ],
    anim: 'navette',
  },
  {
    id: 'slalom', nom: 'Course en slalom', axe: 'cardio', zone: 'cardio', contraction: 'dynamique',
    muscles: ['Jambes', 'Cœur et souffle'],
    standards: { depart: 'Derrière le premier plot.', atteindre: 'Contourner chaque plot (espacés de 2 m) sans le toucher, en zigzag ou en 8.', arrivee: 'Arrivée au dernier plot, retour en trottinant.' },
    consignes: ['Petits pas rapides à l’approche du plot.', 'Pousser sur le pied extérieur pour changer de direction.', 'Regarder le plot suivant, pas ses pieds.'],
    securite: ['Plots souples, espace libre autour du parcours.', 'Un seul élève à la fois sur le parcours.'],
    erreur: 'Faire de grands virages au lieu de changer d’appui près du plot.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Vitesse', moins: 'En trottinant', plus: 'Course rapide avec changements d’appuis' },
      { p: 'Écart entre les plots', moins: '3 m', plus: '1,5 m (virages plus serrés)' },
      { p: 'Trajet', moins: 'Zigzag simple', plus: 'En 8 autour de deux plots, ou en pas chassés' },
    ],
    anim: 'slalom',
  },

  // =============================================================== RENFORCEMENT MUSCULAIRE
  {
    id: 'squat', nom: 'Squat', axe: 'renfo', zone: 'bas', contraction: 'dynamique', ref: true,
    muscles: ['Quadriceps', 'Grands fessiers', 'Adducteurs', 'Lombaires (gainage)'],
    standards: { depart: 'Debout, pieds largeur d’épaules.', atteindre: 'Les hanches passent sous les genoux.', arrivee: 'Retour debout, jambes tendues.' },
    consignes: ['Pousser les fesses en arrière comme pour s’asseoir.', 'Dos droit, poitrine ouverte, talons au sol.', 'Bras tendus devant pour l’équilibre.'],
    securite: ['Genoux dans l’axe des pieds.', 'Avec une charge : dos toujours droit, charge tenue contre la poitrine.'],
    erreur: 'Les talons qui décollent ou le dos qui s’arrondit.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Charge', moins: 'Poids du corps', plus: 'Kettlebell ou haltère tenu contre la poitrine (goblet squat), medicine ball, un haltère dans chaque main' },
      { p: 'Amplitude', moins: 'S’asseoir sur un banc derrière soi (box squat)', plus: 'Descendre le plus bas possible, talons au sol' },
      { p: 'Explosivité', moins: 'Remontée lente', plus: 'Remontée en sautant (squat jump)' },
    ],
    anim: 'squat',
    variantes: [
      { niv: '−', nom: 'Box squat', anim: 'box-squat', consigne: 'S’asseoir sur un banc bas derrière soi puis se relever.' },
      { niv: '=', nom: 'Standard', anim: 'squat' },
      { niv: '+', nom: 'Squat jump', anim: 'squat-jump', consigne: 'Voir la fiche Squat jump.', lien: 'squat-jump' },
    ],
  },
  {
    id: 'fentes', nom: 'Fentes', axe: 'renfo', zone: 'bas', contraction: 'dynamique', ref: true,
    muscles: ['Quadriceps', 'Grands fessiers', 'Ischio-jambiers', 'Moyens fessiers (équilibre)', 'Psoas (jambe arrière)'],
    standards: { depart: 'Debout, pieds joints.', atteindre: 'Le genou arrière touche le sol.', arrivee: 'Retour debout, on change de jambe.' },
    consignes: ['Faire un grand pas en avant.', 'Descendre tout droit jusqu’à toucher le sol avec le genou arrière.', 'Le genou avant reste au-dessus de la cheville.', 'Pousser sur la jambe avant pour revenir.'],
    securite: ['Poser le genou en douceur (sur un tapis si besoin).', 'Buste droit.'],
    erreur: 'Le genou avant qui dépasse loin devant le pied.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Charge', moins: 'Poids du corps', plus: 'Un haltère ou un kettlebell dans chaque main, bras le long du corps' },
      { p: 'Amplitude', moins: 'Descendre à mi-hauteur, se tenir à un mur', plus: 'Genou arrière qui frôle le sol' },
      { p: 'Déplacement', moins: 'Sur place (même jambe)', plus: 'Fentes marchées, fentes sautées' },
    ],
    anim: 'fente',
    variantes: [
      { niv: '−', nom: 'Step-up', anim: 'step-up', consigne: 'Monter sur un banc bas solide, une jambe puis l’autre.', lien: 'step-up' },
      { niv: '=', nom: 'Standard', anim: 'fente' },
      { niv: '+', nom: 'Fentes sautées', anim: 'fente-sautee', consigne: 'Changer de jambe en sautant, réception souple.' },
    ],
  },
  {
    id: 'step-up', nom: 'Step-up', axe: 'renfo', zone: 'bas', contraction: 'dynamique', ref: true,
    muscles: ['Quadriceps', 'Grands fessiers', 'Mollets (triceps sural)'],
    standards: { depart: 'Debout face à un banc bas solide.', atteindre: 'Debout sur le banc, jambe tendue.', arrivee: 'Redescendre en arrière, changer de jambe.' },
    consignes: ['Poser tout le pied sur le banc.', 'Pousser sur la jambe du dessus (pas sur celle du sol).', 'Redescendre en contrôlant.'],
    securite: ['Banc stable, qui ne bouge pas. Regarder où on pose le pied.'],
    erreur: 'Pousser avec la jambe d’en bas.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Hauteur du banc', moins: 'Marche basse (20 cm)', plus: 'Banc plus haut (40 cm)' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Un haltère dans chaque main, ou un kettlebell contre la poitrine' },
      { p: 'Jambe libre', moins: 'Elle se pose sur le banc', plus: 'Genou monté à l’horizontale en haut' },
    ],
    anim: 'step-up',
  },
  {
    id: 'fente-bulgare', nom: 'Fente bulgare (bulgarian split squat)', axe: 'renfo', zone: 'bas', contraction: 'dynamique', ref: true,
    muscles: ['Quadriceps', 'Grands fessiers', 'Moyens fessiers (équilibre)', 'Psoas (jambe arrière, étiré)'],
    standards: { depart: 'Pied arrière posé sur un banc, pied avant loin devant.', atteindre: 'La hanche passe sous le genou avant.', arrivee: 'Remonter, jambe avant presque tendue.' },
    consignes: ['Le dessus du pied arrière repose sur le banc.', 'Descendre tout droit, buste droit.', 'Faire toutes les répétitions d’un côté, puis changer.'],
    securite: ['Banc solide. Genou avant dans l’axe du pied.'],
    erreur: 'Pied avant trop près du banc : le genou part loin devant.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Charge', moins: 'Poids du corps', plus: 'Un haltère dans chaque main, ou un kettlebell contre la poitrine' },
      { p: 'Hauteur du pied arrière', moins: 'Pied arrière au sol (fente sur place)', plus: 'Pied arrière sur un banc' },
      { p: 'Équilibre', moins: 'Une main sur un mur', plus: 'Sans appui' },
    ],
    anim: 'fente-bulgare',
    variantes: [
      { niv: '−', nom: 'Fentes sur place', anim: 'fente', consigne: 'Sans banc : fente avant, retour, même jambe.' },
      { niv: '=', nom: 'Standard', anim: 'fente-bulgare' },
    ],
  },
  {
    id: 'hip-thrust', nom: 'Hip thrust', axe: 'renfo', zone: 'bas', contraction: 'dynamique', ref: true,
    muscles: ['Grands fessiers', 'Ischio-jambiers', 'Lombaires'],
    standards: { depart: 'Haut du dos sur un banc, fesses près du sol, pieds à plat.', atteindre: 'Alignement épaules - bassin - genoux.', arrivee: 'Redescendre les fesses sans les poser.' },
    consignes: ['Pousser dans les talons pour monter le bassin.', 'Serrer les fesses en haut, tenir 1 seconde.', 'Menton rentré, regard vers les genoux.'],
    securite: ['Banc calé contre un mur. Ne pas creuser le bas du dos en haut.'],
    erreur: 'Monter trop haut en cambrant au lieu de serrer les fesses.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Position du dos', moins: 'Épaules au sol (pont fessier)', plus: 'Haut du dos sur un banc' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Kettlebell, haltère ou medicine ball posé sur le bassin, tenu à deux mains' },
      { p: 'Appuis', moins: 'Deux pieds', plus: 'Un seul pied, l’autre jambe tendue en l’air' },
      { p: 'Tenue en haut', moins: '1 seconde', plus: '3 secondes, fesses serrées' },
    ],
    anim: 'hip-thrust',
    variantes: [
      { niv: '−', nom: 'Au sol (pont fessier)', anim: 'pont-fessier', consigne: 'Épaules au sol, même geste du bassin.' },
      { niv: '=', nom: 'Standard', anim: 'hip-thrust' },
      { niv: '+', nom: 'Sur une jambe', anim: 'hip-thrust-une-jambe', consigne: 'Une jambe tendue en l’air, l’autre pousse.' },
    ],
  },
  {
    id: 'chaise', nom: 'Chaise', axe: 'renfo', zone: 'bas', contraction: 'isometrique', ref: true,
    muscles: ['Quadriceps', 'Grands fessiers'],
    standards: { depart: 'Dos contre le mur.', atteindre: 'Cuisses horizontales, genoux à angle droit.', arrivee: 'Tenir le temps demandé, puis remonter.' },
    consignes: ['Glisser le dos le long du mur.', 'Genoux au-dessus des chevilles.', 'Respirer normalement pendant la tenue.'],
    securite: ['Arrêter si une douleur apparaît au genou.'],
    erreur: 'Cuisses pas horizontales, ou mains posées sur les cuisses.',
    parametres: [
      { p: 'Durée de la tenue', moins: '15 à 20 s', plus: '45 s à 1 min' }, RECUP,
      { p: 'Angle des genoux', moins: 'Moins descendu (genoux à 120°)', plus: 'Cuisses horizontales (90°)' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball ou kettlebell posé sur les cuisses' },
      { p: 'Appuis', moins: 'Deux jambes', plus: 'Une jambe tendue devant' },
    ],
    anim: 'chaise',
    variantes: [
      { niv: '=', nom: 'Deux jambes', anim: 'chaise' },
      { niv: '+', nom: 'Sur une jambe', anim: 'chaise-une-jambe', consigne: 'Tendre une jambe devant, 20 secondes de chaque côté.' },
    ],
  },
  {
    id: 'broad-jump', nom: 'Broad jump (saut en longueur)', axe: 'street', zone: 'bas', contraction: 'pliometrique', ref: true,
    muscles: ['Grands fessiers', 'Quadriceps', 'Mollets (triceps sural)', 'Ischio-jambiers'],
    standards: { depart: 'Debout, pieds joints.', atteindre: 'Sauter le plus loin possible vers l’avant.', arrivee: 'Réception pieds joints, en amortissant.' },
    consignes: ['Fléchir, bras en arrière.', 'Lancer les bras vers l’avant et pousser fort.', 'Se réceptionner pieds joints, genoux fléchis, et se stabiliser.'],
    securite: ['Réception souple, genoux dans l’axe. Espace libre devant.'],
    erreur: 'Se réceptionner jambes tendues.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Distance', moins: 'Petits sauts', plus: 'Le plus loin possible' },
      { p: 'Enchaînement', moins: 'Se stabiliser 2 s après chaque saut', plus: 'Sauts enchaînés sans pause' },
    ],
    anim: 'broad-jump',
  },
  {
    id: 'box-jump', nom: 'Box jump', axe: 'street', zone: 'bas', contraction: 'pliometrique',
    muscles: ['Quadriceps', 'Grands fessiers', 'Mollets (triceps sural)'],
    standards: { depart: 'Debout, pieds largeur de hanches, face à une caisse solide.', atteindre: 'Réception pieds à plat sur la caisse, genoux fléchis.', arrivee: 'Se redresser debout sur la caisse, hanches tendues, puis redescendre en marchant en arrière.' },
    consignes: ['Fléchir, bras en arrière.', 'Lancer les bras et sauter en montant les genoux.', 'Se réceptionner en douceur, pieds entiers sur la caisse.', 'Redescendre un pied après l’autre (on ne saute pas en arrière).'],
    securite: ['Caisse stable et non glissante, rien autour.', 'Toujours redescendre en marchant.', 'Commencer par une caisse basse.'],
    erreur: 'Atterrir sur la pointe des pieds au bord de la caisse.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Hauteur de la caisse', moins: 'Marche basse ou banc (20 à 30 cm)', plus: 'Caisse plus haute (40 à 60 cm)' },
      { p: 'Enchaînement', moins: 'Se stabiliser 2 s en haut', plus: 'Remonter dès que les pieds touchent le sol' },
      { p: 'Appuis', moins: 'Deux pieds', plus: 'Step-up sauté sur un pied' },
    ],
    anim: 'box-jump',
  },
  {
    id: 'high-jump', nom: 'High jump (saut d’obstacle)', axe: 'street', zone: 'bas', contraction: 'pliometrique', ref: true,
    muscles: ['Mollets (triceps sural)', 'Quadriceps', 'Grands fessiers'],
    standards: { depart: 'Debout, pieds joints, devant un obstacle bas.', atteindre: 'Sauter par-dessus l’obstacle, genoux montés.', arrivee: 'Réception souple, on repart dans l’autre sens.' },
    consignes: ['Petits sauts rebondis par-dessus l’obstacle.', 'Monter les genoux.', 'Choisir la hauteur de l’obstacle selon son niveau.'],
    securite: ['Obstacle en mousse qui tombe si on le touche.'],
    erreur: 'Se réceptionner talons d’abord.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Hauteur de l’obstacle', moins: 'Ligne au sol ou obstacle très bas', plus: 'Obstacle plus haut' },
      { p: 'Direction', moins: 'D’avant en arrière', plus: 'Par-dessus sur le côté, ou sur un pied' },
    ],
    anim: 'high-jump',
  },
  {
    id: 'planche', nom: 'Planche (gainage)', axe: 'renfo', zone: 'tronc', contraction: 'isometrique', ref: true,
    muscles: ['Transverse', 'Grand droit', 'Obliques', 'Grands fessiers', 'Deltoïdes (épaules)'],
    standards: { depart: 'Sur les avant-bras et la pointe des pieds.', atteindre: 'Corps aligné : épaules, bassin, chevilles.', arrivee: 'Tenir le temps demandé.' },
    consignes: ['Coudes sous les épaules.', 'Rentrer le nombril, serrer les fesses.', 'Regard vers le sol, respirer.'],
    securite: ['Stop dès que le dos se creuse.'],
    erreur: 'Le bassin trop haut ou qui tombe.',
    parametres: [
      { p: 'Durée de la tenue', moins: '15 à 20 s', plus: '45 s à 1 min et plus' }, RECUP,
      { p: 'Appuis', moins: 'Sur les genoux', plus: 'Lever un bras et la jambe opposée (gainage dynamique)' },
      { p: 'Mouvement', moins: 'Immobile', plus: 'Balancer le bassin, toucher l’épaule opposée' },
      { p: 'Hauteur des pieds', moins: 'Pieds au sol', plus: 'Pieds sur un banc' },
    ],
    anim: 'planche',
    variantes: [
      { niv: '−', nom: 'Sur les genoux', anim: 'planche-genoux', consigne: 'Genoux au sol, corps aligné des épaules aux genoux.' },
      { niv: '=', nom: 'Standard', anim: 'planche' },
      { niv: '+', nom: 'Gainage dynamique', anim: 'gainage-dynamique', consigne: 'Lever un bras et la jambe opposée, sans que le bassin bouge.' },
    ],
  },
  {
    id: 'russian-twist', nom: 'Russian twist', axe: 'renfo', zone: 'tronc', contraction: 'dynamique', ref: true,
    muscles: ['Obliques', 'Grand droit', 'Psoas'],
    standards: { depart: 'Assis, buste penché en arrière, pieds suspendus.', atteindre: 'On pivote le buste pour toucher le sol d’un côté.', arrivee: 'Puis de l’autre côté.' },
    consignes: ['Dos droit, buste à 45°.', 'Tourner les épaules, pas seulement les bras.', 'Toucher le sol à côté de la hanche.'],
    securite: ['Garder le dos droit, ne pas l’arrondir.'],
    erreur: 'Bouger seulement les bras.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Pieds', moins: 'Talons posés au sol', plus: 'Pieds suspendus' },
      { p: 'Charge', moins: 'Mains vides', plus: 'Medicine ball, haltère ou kettlebell léger tenu à deux mains' },
      { p: 'Inclinaison du buste', moins: 'Buste presque droit', plus: 'Buste plus penché en arrière' },
    ],
    anim: 'russian-twist',
    variantes: [
      { niv: '−', nom: 'Pieds au sol', anim: 'russian-twist-pieds-sol', consigne: 'Talons posés au sol.' },
      { niv: '=', nom: 'Pieds suspendus', anim: 'russian-twist' },
    ],
  },
  // --- Gainage et abdominaux (demande de Gabin, 01/12/2026 : obliques, transverse, crunchs de face et sur les côtés)
  {
    id: 'crunch', nom: 'Crunch', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Grand droit (partie haute)'],
    standards: { depart: 'Allongé sur le dos, genoux fléchis, pieds à plat.', atteindre: 'Les omoplates décollent du sol, le bas du dos reste collé.', arrivee: 'Redescendre en contrôlant, sans reposer la tête.' },
    consignes: ['Mains croisées sur la poitrine (ou aux tempes, sans tirer sur la nuque).', 'Enrouler le haut du dos en soufflant.', 'Regard vers le plafond, un poing entre le menton et la poitrine.'],
    securite: ['Ne jamais tirer sur la nuque avec les mains.', 'Le bas du dos reste au sol.'],
    erreur: 'Tirer sur la tête avec les mains, ou se relever jusqu’en position assise avec le dos qui décolle.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Position des bras', moins: 'Bras tendus vers les genoux', plus: 'Mains aux tempes, puis bras tendus derrière la tête' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball ou haltère léger tenu contre la poitrine' },
      { p: 'Jambes', moins: 'Pieds au sol', plus: 'Jambes en l’air, genoux à 90°' },
    ],
    anim: 'crunch',
  },
  {
    id: 'crunch-oblique', nom: 'Crunch oblique', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Obliques', 'Grand droit'],
    standards: { depart: 'Allongé sur le dos, genoux fléchis, pieds à plat, mains aux tempes.', atteindre: 'Enrouler en tournant : l’épaule va vers le genou opposé.', arrivee: 'Redescendre, puis l’autre côté.' },
    consignes: ['C’est l’épaule qui tourne vers le genou, pas seulement le coude.', 'Souffler en montant.', 'Le bas du dos reste au sol.'],
    securite: ['Ne pas tirer sur la nuque.'],
    erreur: 'Bouger seulement le coude, sans tourner les épaules.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Jambes', moins: 'Pieds au sol', plus: 'Cheville posée sur le genou opposé, ou jambes en l’air' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball légère tenue à deux mains' },
    ],
    anim: 'crunch-oblique',
    variantes: [
      { niv: '=', nom: 'Crunch oblique', anim: 'crunch-oblique' },
      { niv: '+', nom: 'Crunch bicyclette', anim: 'crunch-bicyclette', consigne: 'Jambes en l’air : un genou vient vers le coude opposé pendant que l’autre jambe se tend, comme pour pédaler.', lien: 'crunch-bicyclette' },
    ],
  },
  {
    id: 'crunch-bicyclette', nom: 'Crunch bicyclette', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Obliques', 'Grand droit', 'Psoas'],
    standards: { depart: 'Sur le dos, épaules décollées, mains aux tempes, jambes en l’air.', atteindre: 'Le coude va vers le genou opposé, l’autre jambe se tend.', arrivee: 'On alterne, comme pour pédaler.' },
    consignes: ['Tourner les épaules d’un côté puis de l’autre.', 'La jambe tendue reste au-dessus du sol.', 'Souffler à chaque rotation.'],
    securite: ['Bas du dos collé au sol. Ne pas tirer sur la nuque.'],
    erreur: 'Aller trop vite en ne tournant plus les épaules.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Rythme', moins: 'Lent, 2 s par côté', plus: 'Rapide en gardant la rotation' },
      { p: 'Jambe tendue', moins: 'Haute (à 45°)', plus: 'Près du sol' },
    ],
    anim: 'crunch-bicyclette',
  },
  {
    id: 'toucher-talons', nom: 'Toucher de talons', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Obliques', 'Grand droit'],
    standards: { depart: 'Sur le dos, genoux fléchis, pieds à plat, épaules décollées.', atteindre: 'Se pencher sur le côté pour toucher le talon avec la main.', arrivee: 'Toucher l’autre talon, en alternant.' },
    consignes: ['Bras tendus le long du corps, au-dessus du sol.', 'Le buste se penche sur le côté (pas vers l’avant).', 'Les épaules restent décollées tout le temps.'],
    securite: ['Garder le menton légèrement rentré.'],
    erreur: 'Reposer la tête et les épaules entre deux touches.',
    parametres: [
      TEMPS, RECUP, RYTHME,
      { p: 'Pieds', moins: 'Pieds proches des fesses', plus: 'Pieds plus loin (il faut se pencher davantage)' },
    ],
    anim: 'toucher-talons',
  },
  {
    id: 'releve-jambes', nom: 'Relevés de jambes', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Grand droit (partie basse)', 'Psoas', 'Transverse'],
    standards: { depart: 'Allongé sur le dos, jambes tendues, mains sous les fesses ou le long du corps.', atteindre: 'Jambes à la verticale.', arrivee: 'Redescendre lentement sans toucher le sol.' },
    consignes: ['Plaquer le bas du dos au sol pendant tout le mouvement.', 'Monter les jambes serrées, tendues.', 'Redescendre lentement (2 à 3 s).'],
    securite: ['Si le bas du dos se creuse : plier les genoux ou s’arrêter plus haut.'],
    erreur: 'Le bas du dos qui décolle quand les jambes descendent.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Jambes', moins: 'Genoux fléchis', plus: 'Jambes tendues' },
      { p: 'Amplitude', moins: 'S’arrêter à 45°', plus: 'Jambes à 5 cm du sol en bas' },
    ],
    anim: 'releve-jambes',
  },
  {
    id: 'dead-bug', nom: 'Dead bug', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Transverse', 'Grand droit', 'Obliques'],
    standards: { depart: 'Sur le dos, bras tendus vers le plafond, hanches et genoux à angle droit.', atteindre: 'Un bras derrière la tête et la jambe opposée tendue près du sol.', arrivee: 'Revenir, puis l’autre côté.' },
    consignes: ['Le bas du dos reste collé au sol tout le temps.', 'Bouger lentement, en soufflant.', 'Bras et jambe opposés en même temps.'],
    securite: ['Si le dos se creuse, ne pas descendre la jambe aussi bas.'],
    erreur: 'Aller vite et creuser le bas du dos.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Mouvement', moins: 'Seulement les jambes, ou seulement les bras', plus: 'Bras et jambe opposés, jambe à 5 cm du sol' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Haltère léger ou medicine ball dans les mains' },
    ],
    anim: 'dead-bug',
  },
  {
    id: 'bird-dog', nom: 'Bird dog', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Lombaires (érecteurs du rachis)', 'Grands fessiers', 'Transverse', 'Deltoïdes (épaules)'],
    standards: { depart: 'À quatre pattes : mains sous les épaules, genoux sous les hanches.', atteindre: 'Un bras tendu devant et la jambe opposée tendue derrière, à l’horizontale.', arrivee: 'Revenir, puis l’autre côté.' },
    consignes: ['Le dos reste plat, comme une table.', 'Le bassin ne bascule pas sur le côté.', 'Tenir 2 secondes en position tendue.'],
    securite: ['Regard vers le sol, nuque dans l’axe du dos.'],
    erreur: 'Monter la jambe trop haut en creusant le dos.',
    parametres: [
      TEMPS, RECUP,
      { p: 'Tenue', moins: 'Pas de pause', plus: '3 à 5 s en position tendue' },
      { p: 'Mouvement', moins: 'Seulement la jambe', plus: 'Ramener coude et genou sous le ventre entre deux extensions' },
    ],
    anim: 'bird-dog',
  },
  {
    id: 'superman', nom: 'Superman', axe: 'renfo', zone: 'tronc', contraction: 'isometrique',
    muscles: ['Lombaires (érecteurs du rachis)', 'Grands fessiers', 'Trapèzes', 'Ischio-jambiers'],
    standards: { depart: 'Allongé sur le ventre, bras tendus devant.', atteindre: 'Bras, poitrine et jambes décollés de quelques centimètres.', arrivee: 'Tenir, puis reposer.' },
    consignes: ['Regarder le sol : la nuque reste dans l’axe.', 'Décoller peu, mais garder les bras et les jambes tendus.', 'Serrer les fesses.'],
    securite: ['Ne pas lever la tête vers l’avant. Arrêter si le bas du dos fait mal.'],
    erreur: 'Monter trop haut en cassant la nuque.',
    parametres: [
      { p: 'Durée de la tenue', moins: '2 s', plus: '10 s' }, RECUP,
      { p: 'Mouvement', moins: 'Seulement les bras, ou seulement les jambes', plus: 'Bras et jambes ensemble, puis « nager » (bras et jambes alternés)' },
    ],
    anim: 'superman',
  },

  // =============================================================== GYMNASTIQUE / STREET WORKOUT
  {
    id: 'pompes', nom: 'Pompes', axe: 'street', zone: 'haut', contraction: 'dynamique', ref: true,
    muscles: ['Pectoraux', 'Triceps'],
    standards: { depart: 'Bras tendus, corps aligné.', atteindre: 'La poitrine touche le sol.', arrivee: 'On finit bras tendus.' },
    consignes: ['Mains un peu plus larges que les épaules.', 'Coudes vers l’arrière (pas sur les côtés).', 'Le corps reste gainé comme une planche.'],
    securite: ['Stop posture : dos qui se creuse, épaule qui monte vers l’oreille, douleur.'],
    erreur: 'Le ventre touche le sol avant la poitrine.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Hauteur des mains', moins: 'Mains sur un banc ou une table', plus: 'Mains au sol' },
      { p: 'Hauteur des pieds', moins: 'Genoux au sol', plus: 'Pieds sur un banc' },
      { p: 'Écartement des mains', moins: 'Mains larges', plus: 'Mains serrées (plus de triceps)' },
      { p: 'Explosivité', moins: 'Remontée lente', plus: 'Pompes claquées' },
    ],
    anim: 'pompe',
    variantes: [
      { niv: '1', nom: 'Mains surélevées', anim: 'pompe-mains-banc', consigne: 'Mains sur un banc : plus facile.' },
      { niv: '1', nom: 'Sur les genoux', anim: 'pompe-genoux', consigne: 'Genoux au sol, corps aligné des épaules aux genoux.' },
      { niv: '2', nom: 'Au sol', anim: 'pompe' },
      { niv: '3', nom: 'Pieds surélevés', anim: 'pompe-pieds-banc', consigne: 'Pieds sur un banc : plus de poids sur les bras.' },
      { niv: '3', nom: 'Pompes claquées', anim: 'pompe-claquee', consigne: 'Pousser fort pour décoller les mains et claquer.' },
    ],
  },
  {
    id: 'body-rows', nom: 'Body rows (tirage sous une table)', axe: 'street', zone: 'haut', contraction: 'dynamique', ref: true,
    muscles: ['Dorsaux', 'Biceps'],
    standards: { depart: 'Allongé sous une table solide, mains au bord du plateau, bras tendus.', atteindre: 'La poitrine touche le plateau.', arrivee: 'On finit bras tendus.' },
    consignes: ['Talons au sol, corps gainé.', 'Tirer les coudes vers l’arrière, serrer les omoplates.', 'Redescendre lentement.'],
    securite: ['Table lourde et stable, qui ne peut pas basculer : vérifiée par le professeur. Si besoin, un camarade s’assoit dessus.'],
    erreur: 'Le bassin qui tombe pendant le tirage.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Position des jambes', moins: 'Genoux fléchis, pieds à plat', plus: 'Jambes tendues, puis talons sur un banc' },
      { p: 'Inclinaison du corps', moins: 'Corps plus vertical (table plus haute)', plus: 'Corps horizontal' },
      { p: 'Tenue en haut', moins: 'Pas de pause', plus: 'Pause de 2 s, poitrine au plateau' },
    ],
    anim: 'body-row',
    variantes: [
      { niv: '1', nom: 'Jambes fléchies', anim: 'body-row-flechi', consigne: 'Pieds à plat, genoux fléchis : plus facile.' },
      { niv: '2', nom: 'Jambes tendues', anim: 'body-row' },
      { niv: '3', nom: 'Jambes surélevées', anim: 'body-row-pieds-banc', consigne: 'Talons sur un banc : corps horizontal.' },
    ],
  },
  {
    id: 'dips', nom: 'Triceps dips', axe: 'street', zone: 'haut', contraction: 'dynamique', ref: true,
    muscles: ['Triceps', 'Pectoraux'],
    standards: { depart: 'Mains sur un banc derrière soi, bras tendus.', atteindre: 'L’épaule descend sous le coude.', arrivee: 'On finit bras tendus.' },
    consignes: ['Doigts vers l’avant, mains largeur d’épaules.', 'Les fesses frôlent le banc.', 'Coudes vers l’arrière.'],
    securite: ['Banc ou table solide. Ne pas descendre plus bas si l’épaule fait mal.'],
    erreur: 'Bouger avec les jambes au lieu des bras.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Position des jambes', moins: 'Genoux fléchis, pieds près du banc', plus: 'Jambes tendues, puis talons sur un 2e banc' },
      { p: 'Amplitude', moins: 'Descendre à mi-hauteur', plus: 'Épaule sous le coude' },
      { p: 'Charge', moins: 'Poids du corps', plus: 'Medicine ball ou haltère posé sur les cuisses (jambes tendues)' },
    ],
    anim: 'dips',
    variantes: [
      { niv: '1', nom: 'Jambes fléchies', anim: 'dips-flechi', consigne: 'Pieds à plat près du banc.' },
      { niv: '2', nom: 'Jambes tendues', anim: 'dips' },
      { niv: '3', nom: 'Jambes surélevées', anim: 'dips-pieds-banc', consigne: 'Talons sur un deuxième banc.' },
    ],
  },
  {
    id: 'pike-push-up', nom: 'Pike push-up', axe: 'street', zone: 'haut', contraction: 'dynamique', ref: true,
    muscles: ['Épaules', 'Triceps'],
    standards: { depart: 'Bras tendus, hanches hautes (corps en V à l’envers).', atteindre: 'La tête touche le sol.', arrivee: 'On finit bras tendus.' },
    consignes: ['Mains et pieds au sol, fesses vers le plafond.', 'Plier les bras : la tête descend devant les mains.', 'Pousser pour remonter.'],
    securite: ['Descendre doucement : la tête frôle le sol, elle ne tape pas.'],
    erreur: 'Les hanches qui descendent (ça devient une pompe).',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Hauteur des pieds', moins: 'Pieds au sol', plus: 'Pieds sur un banc bas' },
      { p: 'Amplitude', moins: 'Descendre à mi-hauteur', plus: 'La tête frôle le sol' },
      { p: 'Préparation', moins: 'Pompes sur les genoux', plus: 'Appui tendu renversé au mur' },
    ],
    anim: 'pike',
    variantes: [
      { niv: '1', nom: 'Pieds au sol', anim: 'pike' },
      { niv: '2', nom: 'Pieds sur un banc', anim: 'pike-pieds-banc', consigne: 'Les pieds sur un banc : plus de poids sur les épaules.' },
    ],
  },
  {
    id: 'atr', nom: 'Appui tendu renversé au mur', axe: 'street', zone: 'haut', contraction: 'isometrique', ref: true,
    muscles: ['Épaules', 'Triceps', 'Gainage'],
    standards: { depart: 'Face au mur, en appui sur les mains.', atteindre: 'Corps aligné à la verticale, bras tendus.', arrivee: 'Tenir, puis redescendre en contrôlant.' },
    consignes: ['Bras tendus, mains écartées largeur d’épaules.', 'Regarder entre ses mains.', 'Serrer les fesses et le ventre.'],
    securite: ['Tapis au pied du mur, rien autour. Redescendre une jambe après l’autre.'],
    erreur: 'Bras fléchis ou dos très creusé.',
    parametres: [
      { p: 'Durée de la tenue', moins: '5 s', plus: '20 à 30 s' }, RECUP,
      { p: 'Position', moins: 'Face au mur, pieds à mi-hauteur', plus: 'Dos au mur, sans le mur, puis pompes en ATR (ATR push-ups)' },
      { p: 'Mouvement', moins: 'Immobile', plus: 'Toucher l’épaule avec une main, en restant gainé' },
      { p: 'Aide', moins: 'Un camarade pare (tient les cuisses)', plus: 'Seul' },
    ],
    anim: 'atr-face-mur',
    variantes: [
      { niv: '1', nom: 'Face au mur', anim: 'atr-face-mur', consigne: 'Monter les pieds le long du mur.' },
      { niv: '2', nom: 'Dos au mur', anim: 'atr-dos-mur', consigne: 'Lancer les jambes, les talons touchent le mur, tenir 10 secondes.' },
      { niv: '3', nom: 'Sans le mur', anim: 'atr-tenu', consigne: 'En fente, lancer la jambe arrière, assembler les pieds à la verticale et tenir 2 secondes sans le mur, corps gainé. Redescendre une jambe après l’autre. Avec une parade au début.' },
      { niv: '4', nom: 'ATR push-ups', anim: 'atr-pompes', consigne: 'En ATR dos au mur, plier les bras jusqu’à ce que la tête frôle le sol un peu devant les mains, puis repousser bras tendus.' },
    ],
  },
  {
    id: 'grimper-corde', nom: 'Grimper à la corde', axe: 'street', zone: 'haut', contraction: 'dynamique',
    muscles: ['Dorsaux', 'Biceps', 'Avant-bras (prise)', 'Gainage'],
    standards: { depart: 'Debout sous la corde, les deux mains en haut, l’une au-dessus de l’autre.', atteindre: 'Toucher le repère en haut (ou la hauteur fixée).', arrivee: 'Redescendre main sous main jusqu’au sol, sans glisser.' },
    consignes: ['Monter les genoux, puis pincer la corde entre les pieds (un pied sur l’autre).', 'Pousser sur les jambes ET tirer avec les bras pour monter.', 'Monter une main, puis l’autre, au-dessus de la tête.', 'Pour descendre : les pieds pincent la corde, les mains descendent l’une sous l’autre.'],
    securite: ['Tapis épais sous la corde, personne en dessous.', 'Ne JAMAIS se laisser glisser : brûlures aux mains et aux jambes.', 'Fixer une hauteur à ne pas dépasser (repère sur la corde) et redescendre avant d’être épuisé.'],
    erreur: 'Monter seulement avec les bras (on s’épuise vite) ou se laisser glisser pour descendre.',
    parametres: [
      { p: 'Hauteur à atteindre', moins: '1 ou 2 « pas » de pince, puis redescendre', plus: 'Jusqu’au repère en haut' },
      { p: 'Aide des jambes', moins: 'Pince des pieds à chaque fois', plus: 'Sans les pieds (bras seuls), jambes en équerre' },
      { p: 'Nombre de montées', moins: '1 montée, longue récupération', plus: '2 ou 3 montées' }, RECUP,
      { p: 'Préparation', moins: 'Body rows, se suspendre au sol (assis → debout en tirant sur la corde)', plus: 'Montée chronométrée' },
    ],
    anim: 'corde-pieds',
    variantes: [
      { niv: '1', nom: 'Avec la pince des pieds', anim: 'corde-pieds', consigne: 'Genoux en haut, pieds qui pincent la corde, on se grandit sur les jambes.' },
      { niv: '2', nom: 'Bras seuls', anim: 'corde-bras', consigne: 'Sans les pieds : tirer, monter une main puis l’autre. Jambes tendues devant (ou pendantes).' },
    ],
  },
  {
    id: 'planche-laterale', nom: 'Planche latérale', axe: 'renfo', zone: 'tronc', contraction: 'isometrique',
    muscles: ['Obliques', 'Carré des lombes', 'Moyens fessiers', 'Transverse'],
    standards: { depart: 'Sur le côté, en appui sur un avant-bras.', atteindre: 'Bassin décollé, corps aligné.', arrivee: 'Tenir, puis changer de côté.' },
    consignes: ['Coude sous l’épaule.', 'Pieds l’un sur l’autre (ou l’un devant l’autre).', 'Pousser le bassin vers le haut.'],
    securite: ['Stop si l’épaule fait mal.'],
    erreur: 'Le bassin qui tombe.',
    parametres: [
      { p: 'Durée de la tenue', moins: '15 s par côté', plus: '45 s par côté' }, RECUP,
      { p: 'Appuis', moins: 'Genou du dessous au sol', plus: 'Bras tendu (main au sol), ou jambe du dessus levée' },
      { p: 'Mouvement', moins: 'Immobile', plus: 'Descendre et remonter le bassin' },
    ],
    anim: 'planche-laterale',
  },
  {
    id: 'hollow-body', nom: 'Hollow body', axe: 'renfo', zone: 'tronc', contraction: 'isometrique',
    muscles: ['Grand droit', 'Transverse', 'Psoas'],
    standards: { depart: 'Allongé sur le dos, bras au-dessus de la tête.', atteindre: 'Épaules et jambes décollées, bas du dos collé au sol.', arrivee: 'Tenir le temps demandé.' },
    consignes: ['Plaquer le bas du dos au sol.', 'Décoller les épaules et les jambes tendues.', 'Le corps forme une banane.'],
    securite: ['Si le bas du dos décolle : monter les jambes plus haut ou plier les genoux.'],
    erreur: 'Le bas du dos qui se creuse.',
    parametres: [
      { p: 'Durée de la tenue', moins: '10 à 15 s', plus: '30 à 45 s' }, RECUP,
      { p: 'Jambes', moins: 'Genoux fléchis au-dessus des hanches', plus: 'Jambes tendues, près du sol' },
      { p: 'Bras', moins: 'Le long du corps', plus: 'Tendus au-dessus de la tête' },
      { p: 'Mouvement', moins: 'Immobile', plus: 'Se balancer d’avant en arrière (hollow rock)' },
    ],
    anim: 'hollow-body',
    variantes: [
      { niv: '1', nom: 'Genoux fléchis', anim: 'hollow-groupe', consigne: 'Genoux pliés au-dessus des hanches, bras le long du corps.' },
      { niv: '2', nom: 'Bras et jambes tendus', anim: 'hollow-body' },
    ],
  },
  {
    id: 'jambes-equilibre', nom: 'Jambes en équilibre', axe: 'street', zone: 'bas', contraction: 'dynamique',
    muscles: ['Quadriceps', 'Fessiers'],
    standards: { depart: 'Debout.', atteindre: 'Selon le niveau : assis sur le banc, fente bulgare, chaise sur une jambe.', arrivee: 'Retour debout sans perdre l’équilibre.' },
    consignes: ['Niveau 1 : squat sur un banc.', 'Niveau 2 : fente bulgare (pied arrière sur le banc).', 'Niveau 3 : chaise sur une jambe, 20 secondes.'],
    securite: ['Banc stable, mur à portée de main.'],
    erreur: 'Perdre l’alignement genou - pied.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Appuis', moins: 'Deux jambes, une main au mur', plus: 'Une seule jambe, sans appui' },
      { p: 'Hauteur du banc', moins: 'Banc haut (on descend moins)', plus: 'Banc bas' },
    ],
    anim: 'box-squat',
    variantes: [
      { niv: '1', nom: 'Squat sur banc', anim: 'box-squat' },
      { niv: '2', nom: 'Fente bulgare', anim: 'fente-bulgare', lien: 'fente-bulgare' },
      { niv: '3', nom: 'Chaise sur une jambe', anim: 'chaise-une-jambe', lien: 'chaise' },
    ],
  },
  ...RENFO_PLUS,
  ...RENFO_BAS,
  ...RENFO_ISO,
  ...RENFO_PLIO_BAS,
  ...RENFO_PLIO_HAUT,
  ...STREET_PLUS,
];

// Les 3 mobiles d'entraînement (fiche APSA académique, situation révélatrice).
export const MOBILES = [
  {
    id: 'performance', nom: 'Performance', couleur: '#f43f5e', but: 'Gagner en puissance et en explosivité.',
    intensite: 'Élevée : le maximum de répétitions sur chaque exercice. On cherche à augmenter la charge.',
    volume: '6 à 10 exercices, au moins 3 séries.',
    recup: 'Effort = récupération (30 s / 30 s). 2 min entre les séries.',
    autres: 'Exercices pliométriques (sauts), dynamiques et stato-dynamiques. On peut cibler les muscles de son sport.',
  },
  {
    id: 'sante', nom: 'Perte de poids / santé', couleur: '#22c55e', but: 'Se tonifier, se remettre en forme.',
    intensite: 'Faible : à son rythme. On cherche à alléger la charge.',
    volume: 'Au moins 8 exercices. Au moins 3 séries si moins de 10 exercices, au moins 2 sinon.',
    recup: 'Effort plus long que la récupération (30 s / 20 s maximum). 2 à 3 min entre les séries.',
    autres: 'Contractions à charge constante et isométriques. Équilibre entre les 4 familles d’exercices.',
  },
  {
    id: 'convivialite', nom: 'Convivialité', couleur: '#a78bfa', but: 'Entretenir sa condition physique, ensemble.',
    intensite: 'Modérée : rythme imposé ou changements de rythme.',
    volume: '10 à 12 exercices, au moins 2 séries.',
    recup: 'Effort plus long que la récupération, ou égal. 2 min entre les séries.',
    autres: 'Exercices variés, en binôme ou synchronisés. Équilibre entre les 4 familles d’exercices.',
  },
];

// Ce qu'on peut faire varier dans une séance (fiche APSA : durée / répétitions, intensité, récupération, matériel, organisation).
export const PARAMETRES_SEANCE = [
  ['Durée ou répétitions', '20 s, 30 s, 40 s… ou 6, 10, 15 répétitions.'],
  ['Intensité', 'À son rythme, rythme imposé, le plus vite possible.'],
  ['Récupération', 'Entre deux exercices (10 s à 1 min) et entre deux séries (2 à 3 min).'],
  ['Volume', 'Nombre d’exercices et nombre de séries.'],
  ['Charge et matériel', 'Poids du corps, haltères, kettlebells, medicine balls, banc, corde.'],
  ['Organisation', 'Seul, en binôme, en atelier, en circuit.'],
];

// Formats d'effort (minuteur « Mon circuit »).
export const FORMATS = [
  { id: '30-30', nom: '30 / 30', effort: 30, recup: 30, tours: 3, info: '30 s d’effort, 30 s de récupération : effort égal à la récupération.' },
  { id: '40-20', nom: '40 / 20', effort: 40, recup: 20, tours: 3, info: '40 s d’effort, 20 s de récupération : plus intense.' },
  { id: '30-20', nom: '30 / 20', effort: 30, recup: 20, tours: 3, info: '30 s d’effort, 20 s de récupération.' },
  { id: 'tabata', nom: 'Tabata', effort: 20, recup: 10, tours: 8, info: '20 s d’effort, 10 s de récupération, 8 tours.' },
  { id: 'emom', nom: 'EMOM', effort: 60, recup: 0, tours: 3, emom: true, info: 'Toutes les minutes : on fait ses répétitions, le temps qui reste dans la minute sert de récupération.' },
  { id: 'amrap', nom: 'AMRAP', effort: 300, recup: 0, tours: 1, amrap: true, info: 'Le plus de tours possible du circuit pendant le temps donné. On compte ses tours.' },
];

export const SECURITE = {
  regles: [
    'Échauffement obligatoire avant tout effort.',
    'Chacun choisit son niveau et peut le changer pendant la séance.',
    'Réceptions de saut souples, genoux dans l’axe des pieds.',
    'Espace dégagé autour de chaque atelier : pas de sac ni de bouteille au sol dans les zones de saut.',
    'Charges légères (haltères, kettlebells, medicine balls) que l’on contrôle jusqu’à la dernière répétition. Jamais de dos arrondi sous une charge.',
    'Les charges se posent au sol, elles ne se lâchent pas.',
    'Body rows : seulement sous une table lourde et stable, vérifiée par le professeur.',
    'Boire à chaque rotation.',
  ],
  stop: 'Le juge lève la main et dit « stop posture » dès qu’un dos s’arrondit, qu’une épaule monte vers l’oreille ou qu’une douleur apparaît.',
  malaise: 'Malaise, douleur ou essoufflement anormal : arrêt immédiat et on prévient le professeur.',
};

export const POULS = {
  pouls: 'Deux doigts sur le poignet ou sur le cou, compter les battements pendant 15 secondes, multiplier par 4.',
  rpe: [
    [1, 'Très facile'], [2, 'Facile'], [3, 'Modéré'], [4, 'Un peu dur'], [5, 'Dur'],
    [6, 'Dur +'], [7, 'Très dur'], [8, 'Très très dur'], [9, 'Presque maximal'], [10, 'Effort maximal'],
  ],
};
