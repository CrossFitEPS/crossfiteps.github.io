// « Mon carnet de CrossFit » : les pages que les élèves remplissent, ajoutées par Gabin au fil des séances
// (« rajoute-moi une page avec ça dessus »). L'identifiant `id` d'une page ne change JAMAIS une fois publiée :
// c'est sous ce nom que les réponses des élèves sont enregistrées.
//
// Une page : { id, titre, sous, consigne, blocs: [...] }. Types de bloc :
//  - { type: 'tableau', id, titre?, colonnes: [{ id, label, type }], lignes: ['Atelier 1', …] }
//      types de colonne : 'exercice' (texte avec la liste des exercices proposée), 'niveau' (− = +), 'rpe' (1 à 10),
//      'pouls' (battements en 15 s, affiche × 4), 'texte', 'circuit' (bouton « Joindre mon circuit » : lien vers le circuit
//      préparé dans « Mon circuit », rouvert tel quel). parLigne: ['circuit', 'exercice', …] = un type différent par ligne.
//      'charge' (kg utilisés avec haltère / kettlebell / medicine ball ; parLigne avec 'vide' pour les lignes sans charge),
//      `aide` sur un tableau = consigne affichée sous son titre ; `doses: ['40 s', '10 rép.', …]` à côté de `fixes` = durée ou
//      nombre de répétitions imposé, affiché sous l'exercice.
//      `fixes: [id | [id, id], …]` sur une colonne = exercice déjà écrit pour chaque ligne (lien vers sa fiche, rien à remplir).
//  - { type: 'texte', id, label }  (zone de texte libre)
//  - { type: 'pouls', id, label, aide? }  (une seule valeur : battements en 15 s, avec le calcul × 4)

export const PAGES = [
  {
    id: 'seance-1-cardio',
    titre: 'Séance 1 : Le cardio',
    sous: 'Mon carnet d’exploration',
    consigne: 'Après chaque atelier, note l’exercice, ton niveau (− facile, = standard, + difficile), ton RPE (effort ressenti de 1 à 10) et, quand on te le demande, ton pouls sur 15 s (× 4 = battements par minute).',
    blocs: [
      // ajouté le 02/12/2026 (demande de Gabin) : apprendre à prendre son pouls dès le début de la séance
      { type: 'pouls', id: 'pouls-repos', label: 'Pouls au repos', aide: 'Compte tes battements pendant 15 s (deux doigts sur le poignet ou le cou).' },
      {
        type: 'tableau', id: 'ateliers',
        colonnes: [
          { id: 'exercice', label: 'Exercice', type: 'exercice' },
          { id: 'niveau', label: 'Niveau (− / = / +)', type: 'niveau' },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'pouls', label: 'Pouls 15 s', type: 'pouls' },
        ],
        lignes: ['Atelier 1', 'Atelier 2', 'Atelier 3', 'Atelier 4', 'Atelier 5', 'Atelier 6'],
      },
      {
        type: 'tableau', id: 'formats', titre: 'Les formats d’effort',
        colonnes: [
          // ajouté le 02/12/2026 (demande de Gabin) : le circuit fait (AMRAP, EMOM) ou l'exercice choisi (Tabata)
          { id: 'circuit', label: 'Mon circuit / mon exercice', parLigne: ['circuit', 'exercice', 'circuit'] },
          { id: 'pouls', label: 'Pouls 15 s', type: 'pouls' },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'ressenti', label: 'Ce que j’ai ressenti', type: 'texte' },
        ],
        lignes: ['AMRAP 5 min', 'Tabata 4 min', 'EMOM 6 min'],
      },
      { type: 'texte', id: 'prefere', label: 'Mon format préféré (et pourquoi)' },
    ],
  },
  {
    // demandé par Gabin le 15/12/2026, d'après la séance 2 de Carnet prof (2nde B, 16/12/2026)
    id: 'seance-2-renfo',
    titre: 'Séance 2 : Le renforcement musculaire',
    sous: 'Un muscle, un exercice ; tenir, répéter, rebondir',
    consigne: 'L’exercice de chaque poste est déjà écrit : touche-le pour voir son animation. À chaque poste, note ton niveau (− facile, = standard, + difficile), la charge utilisée en kg quand il y a un haltère ou un ballon, ton RPE (effort ressenti de 1 à 10) et le muscle que tu as senti travailler (pose la main dessus). Est-ce bien le muscle ciblé 🎯 de la fiche ?',
    blocs: [
      {
        type: 'tableau', id: 'haut', titre: 'Atelier haut du corps', aide: 'Chaque poste : 40 s d’effort pour l’exécutant, puis 40 s pour l’observateur. Au signal (toutes les 2 min), on passe à l’atelier suivant.',
        colonnes: [
          { id: 'exercice', label: 'Exercice', type: 'exercice', fixes: ['developpe-couche-halteres', 'elevations-laterales', 'haussement-epaules', 'rowing-un-bras', 'curl-halteres', ['kickback-triceps', 'extension-triceps-nuque'], 'flexion-poignet'], doses: ['40 s', '40 s', '40 s', '40 s', '40 s', '40 s', '40 s'] },
          { id: 'charge', label: 'Charge (kg)', parLigne: ['charge', 'charge', 'charge', 'charge', 'charge', 'charge', 'charge'] },
          { id: 'niveau', label: 'Niveau (− / = / +)', type: 'niveau' },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'senti', label: 'Muscle que j’ai senti', type: 'texte' },
        ],
        lignes: ['🎯 Pectoraux', '🎯 Deltoïdes', '🎯 Trapèzes', '🎯 Grand dorsal', '🎯 Biceps', '🎯 Triceps', '🎯 Avant-bras'],
      },
      {
        type: 'tableau', id: 'tronc', titre: 'Atelier tronc', aide: 'Chaque poste : 40 s d’effort pour l’exécutant, puis 40 s pour l’observateur. Au signal (toutes les 2 min), on passe à l’atelier suivant.',
        colonnes: [
          { id: 'exercice', label: 'Exercice', type: 'exercice', fixes: ['crunch', 'releve-jambes', ['crunch-bicyclette', 'russian-twist'], 'planche-laterale', 'planche', 'dead-bug', ['superman', 'bird-dog']], doses: ['40 s', '40 s', '40 s', '30 s de tenue par côté', '30 s de tenue', '40 s', '40 s'] },
          { id: 'niveau', label: 'Niveau (− / = / +)', type: 'niveau' },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'senti', label: 'Muscle que j’ai senti', type: 'texte' },
        ],
        lignes: ['🎯 Grand droit (haut)', '🎯 Grand droit (bas)', '🎯 Obliques', '🎯 Obliques en tenue', '🎯 Transverse', '🎯 Transverse en mouvement', '🎯 Lombaires'],
      },
      {
        type: 'tableau', id: 'bas', titre: 'Atelier bas du corps', aide: 'Chaque poste : 40 s d’effort pour l’exécutant, puis 40 s pour l’observateur. Au signal (toutes les 2 min), on passe à l’atelier suivant.',
        colonnes: [
          { id: 'exercice', label: 'Exercice', type: 'exercice', fixes: ['squat', 'chaise', 'souleve-terre-roumain', 'hip-thrust', 'abduction-hanche', 'mollets-marche', 'fente-bulgare'], doses: ['40 s', '30 s de tenue', '40 s', '40 s', '40 s', '40 s', '40 s'] },
          { id: 'charge', label: 'Charge (kg)', parLigne: ['charge', 'vide', 'charge', 'vide', 'vide', 'vide', 'vide'] },
          { id: 'niveau', label: 'Niveau (− / = / +)', type: 'niveau' },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'senti', label: 'Muscle que j’ai senti', type: 'texte' },
        ],
        lignes: ['🎯 Quadriceps', '🎯 Quadriceps en tenue', '🎯 Ischio-jambiers', '🎯 Grands fessiers', '🎯 Moyens fessiers', '🎯 Mollets', '🎯 Une jambe (fente bulgare)'],
      },
      {
        type: 'tableau', id: 'contractions', titre: 'Tenir, répéter, rebondir : les 3 types de contraction', aide: 'Ici, chaque exercice a un nombre de répétitions ou un temps de tenue imposé (écrit sous l’exercice). Pliométrie : réceptions souples et silencieuses, récupération complète entre les séries.',
        colonnes: [
          { id: 'exercice', label: 'Exercice', type: 'exercice', fixes: ['chaise', 'pompe-tenue', 'planche', 'squat', 'pompes', 'crunch', 'squat-jump', 'pompe-explosive', 'passes-medecine-ball-assis'], doses: ['30 s de tenue (cuisses horizontales)', '20 s de tenue (coudes à 90°)', '30 s de tenue', '10 répétitions (2 s pour descendre, 2 s pour monter)', '8 répétitions (même tempo)', '12 répétitions lentes', '5 sauts', '5 répétitions', '8 passes'] },
          { id: 'charge', label: 'Charge (kg)', parLigne: ['vide', 'vide', 'vide', 'vide', 'vide', 'vide', 'vide', 'vide', 'charge'] },
          { id: 'rpe', label: 'RPE (1-10)', type: 'rpe' },
          { id: 'ressenti', label: 'Ce que j’ai senti (brûlure, tremblements, fatigue, force du 1er et du dernier saut…)', type: 'texte' },
        ],
        lignes: [
          'Isométrie · bas du corps', 'Isométrie · haut du corps', 'Isométrie · tronc',
          'Dynamique · bas du corps', 'Dynamique · haut du corps', 'Dynamique · tronc',
          'Pliométrie · bas du corps', 'Pliométrie · haut du corps', 'Pliométrie · tronc',
        ],
      },
      { type: 'texte', id: 'comparaison', label: 'Bilan : pour un même muscle (les quadriceps), qu’est-ce qui change entre tenir (chaise), monter-descendre (squat) et sauter (squat jump) ?' },
      { type: 'texte', id: 'mieux-senti', label: 'Pour chaque atelier (haut du corps, tronc, bas du corps) : l’exercice où j’ai le mieux senti le muscle ciblé' },
      { type: 'texte', id: 'difficile', label: 'Le muscle le plus difficile à faire travailler pour moi, et le niveau (− / = / +) qui me convient' },
      { type: 'texte', id: 'courbatures', label: 'Courbatures le lendemain (où ?)' },
    ],
  },
];
