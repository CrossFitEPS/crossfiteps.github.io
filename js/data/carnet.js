// « Mon carnet de CrossFit » : les pages que les élèves remplissent, ajoutées par Gabin au fil des séances
// (« rajoute-moi une page avec ça dessus »). L'identifiant `id` d'une page ne change JAMAIS une fois publiée :
// c'est sous ce nom que les réponses des élèves sont enregistrées.
//
// Une page : { id, titre, sous, consigne, blocs: [...] }. Types de bloc :
//  - { type: 'tableau', id, titre?, colonnes: [{ id, label, type }], lignes: ['Atelier 1', …] }
//      types de colonne : 'exercice' (texte avec la liste des exercices proposée), 'niveau' (− = +), 'rpe' (1 à 10),
//      'pouls' (battements en 15 s, affiche × 4), 'texte', 'circuit' (bouton « Joindre mon circuit » : lien vers le circuit
//      préparé dans « Mon circuit », rouvert tel quel). parLigne: ['circuit', 'exercice', …] = un type différent par ligne.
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
];
