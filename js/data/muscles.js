// Onglet « Anatomie » : schéma du corps (face avant, face arrière) et fiche de chaque muscle (demande de Gabin 16/12/2026).
// Chaque muscle cité dans les exercices (champ « muscles », sans la précision entre parenthèses) doit se retrouver ici,
// par son nom ou par un de ses « alias » (ex. « Épaules » → Deltoïdes). Les noms génériques (Tout le corps, Jambes,
// Gainage, Cœur et souffle) ne sont pas des muscles : ils sont dans HORS_SCHEMA.
//
// Dessin : repère 200 × 460, axe du corps en x = 100. On ne dessine que la MOITIÉ GAUCHE de chaque muscle (x ≤ 100) ;
// la page ajoute le symétrique. « avant » / « arriere » = tracés sur la face avant / arrière.
// traits: { avant|arriere: [...] } = lignes de séparation dessinées dans le muscle (non cliquables).
// profond: true → muscle caché sous d'autres : tracé en pointillés, visible avec le bouton « Muscles profonds ».

/** Contour du corps (moitié gauche, fermée sur l'axe). */
export const SILHOUETTE = 'M100 62 L92 63 C88 71 80 74 70 76 C58 78 50 84 48 96 C46 110 44 130 42 150 C40 160 38 168 36 178 C32 198 30 214 30 232 C28 245 26 258 28 268 C30 275 36 275 38 267 C40 256 40 245 40 237 C43 220 47 200 51 181 C53 172 55 164 57 156 C59 140 61 125 63 112 C64 135 69 160 71 185 C71 198 67 210 65 222 C63 248 65 284 70 318 C70 336 70 351 72 366 C74 390 78 410 80 424 C76 432 73 440 80 443 L96 443 C97 431 94 421 94 412 C94 390 97 366 95 346 C93 331 94 323 96 314 C98 290 100 265 100 246 Z';
export const TETE = 'M100 8 C112 8 118 19 118 32 C118 46 110 56 100 56 C90 56 82 46 82 32 C82 19 88 8 100 8 Z';
export const COU = 'M91 50 L109 50 L109 66 L91 66 Z';

export const ZONES_M = [
  { id: 'haut', nom: 'Haut du corps' },
  { id: 'tronc', nom: 'Tronc' },
  { id: 'bas', nom: 'Bas du corps' },
];

export const MUSCLES = [
  // ---------------------------------------------------------------- haut du corps
  {
    id: 'trapezes', nom: 'Trapèzes', zone: 'haut',
    ou: 'Grand muscle en losange dans le haut du dos : il part du cou et descend entre les omoplates jusqu’au milieu du dos.',
    role: 'Hausse les épaules, serre les omoplates l’une contre l’autre et tient la tête droite.',
    avant: ['M92 64 C87 71 80 74 72 77 L78 80 C85 78 90 75 94 71 Z'],
    arriere: ['M100 58 L93 62 C88 70 80 74 71 78 C78 85 87 94 92 106 C96 120 98 138 100 152 Z'],
  },
  {
    id: 'elevateur-de-la-scapula', nom: 'Élévateur de la scapula', zone: 'haut', profond: true,
    ou: 'Sur le côté du cou, sous le trapèze : il va des vertèbres du cou jusqu’au coin du haut de l’omoplate.',
    role: 'Remonte l’omoplate (haussement d’épaules) et penche le cou sur le côté.',
    arriere: ['M95 54 C93 62 90 70 84 82 L80 80 C86 70 89 62 91 54 Z'],
  },
  {
    id: 'sus-epineux', nom: 'Sus-épineux', zone: 'haut', profond: true,
    ou: 'Au-dessus de l’omoplate, sous le trapèze ; son tendon passe sous l’os de l’épaule.',
    role: 'Lance le début de l’écartement du bras sur le côté et tient la tête de l’humérus bien en place (coiffe des rotateurs).',
    arriere: ['M88 88 C80 86 70 86 60 88 L60 93 C70 92 80 93 87 95 Z'],
  },
  {
    id: 'rhomboides', nom: 'Rhomboïdes', zone: 'haut', profond: true,
    ou: 'Entre la colonne et le bord intérieur de l’omoplate, sous le trapèze.',
    role: 'Rapprochent les omoplates de la colonne (« serrer les omoplates »), par exemple au tirage et au rowing.',
    arriere: ['M98 82 L88 92 L86 122 L98 112 Z'],
  },
  {
    id: 'deltoides', nom: 'Deltoïdes', zone: 'haut', alias: ['Épaules'],
    ou: 'Le « moignon » de l’épaule : il recouvre l’articulation de l’épaule, devant, sur le côté et derrière.',
    role: 'Lève le bras : devant (faisceau antérieur), sur le côté (faisceau moyen) et en arrière (faisceau postérieur).',
    avant: ['M70 80 C59 80 51 87 50 99 C49 111 50 121 53 128 C57 119 61 106 65 97 C67 91 69 86 72 81 Z'],
    arriere: ['M70 80 C59 80 51 87 50 99 C49 111 50 121 53 128 C57 119 63 106 69 96 C71 91 73 86 73 82 Z'],
  },
  {
    id: 'pectoraux', nom: 'Pectoraux', zone: 'haut',
    ou: 'Sur le devant de la poitrine, du sternum jusqu’au bras.',
    role: 'Ramène les bras devant soi et pousse vers l’avant (pompes, développé couché).',
    avant: ['M98 83 L76 82 C70 88 66 98 65 108 C67 117 74 123 85 124 C91 124 95 122 98 118 Z'],
  },
  {
    id: 'grand-dentele', nom: 'Grand dentelé', zone: 'haut',
    ou: 'Sur le côté des côtes, sous l’aisselle : il a la forme de petits doigts (des « dents ») le long des côtes.',
    role: 'Plaque l’omoplate contre les côtes et l’avance (fin de la pompe, bras tendus vers l’avant).',
    avant: ['M66 116 L73 124 L72 128 L66 124 Z', 'M66 127 L74 134 L73 138 L67 135 Z', 'M67 138 L75 144 L74 148 L68 146 Z'],
  },
  {
    id: 'grand-dorsal', nom: 'Grand dorsal', zone: 'haut', alias: ['Dorsaux'],
    ou: 'Le plus large muscle du dos : il part du bas du dos et des côtes et remonte jusqu’au bras, sous l’aisselle.',
    role: 'Tire les bras vers le bas et vers l’arrière (traction, tirage, rowing).',
    arriere: ['M65 122 C72 119 80 116 89 111 L92 118 L92 190 C85 190 79 188 74 186 C70 166 67 142 65 122 Z'],
  },
  {
    id: 'grand-rond', nom: 'Grand rond', zone: 'haut',
    ou: 'Au bord extérieur de l’omoplate, juste au-dessus du grand dorsal, il va de l’omoplate au bras.',
    role: 'Aide le grand dorsal à ramener le bras le long du corps et en arrière.',
    arriere: ['M80 104 C74 106 67 110 62 116 L65 120 C72 118 80 115 86 110 Z'],
  },
  {
    id: 'biceps', nom: 'Biceps', zone: 'haut',
    ou: 'Sur le devant du bras, entre l’épaule et le coude.',
    role: 'Plie le coude et tourne la paume vers le haut (curl, traction).',
    avant: ['M59 117 C53 123 48 135 47 147 C48 156 53 160 56 156 C58 146 60 131 61 119 Z'],
  },
  {
    id: 'brachial-anterieur', nom: 'Brachial antérieur', zone: 'haut',
    ou: 'Sous le biceps, dans le bas du bras ; on le voit dépasser sur le côté, juste au-dessus du coude.',
    role: 'Le plus fort pour plier le coude, quelle que soit la position de la main (curl marteau).',
    avant: ['M46 140 C44 148 42 156 41 164 L47 165 C47 158 46 150 47 144 Z'],
  },
  {
    id: 'triceps', nom: 'Triceps', zone: 'haut',
    ou: 'Sur l’arrière du bras, entre l’épaule et le coude.',
    role: 'Tend le coude (pompes, dips, extensions).',
    arriere: ['M53 122 C49 132 45 142 44 152 C47 160 54 161 57 154 C59 141 61 127 62 115 C59 117 56 119 53 122 Z'],
  },
  {
    id: 'ancone', nom: 'Anconé', zone: 'haut',
    ou: 'Tout petit muscle à l’arrière du coude, côté extérieur.',
    role: 'Aide le triceps à tendre le coude et stabilise le coude.',
    arriere: ['M45 160 L52 162 L46 172 Z'],
  },
  {
    id: 'avant-bras', nom: 'Avant-bras', zone: 'haut', alias: ['Fléchisseur radial du carpe', 'Fléchisseur ulnaire du carpe', 'Long palmaire'],
    ou: 'Entre le coude et le poignet. Devant : les fléchisseurs (ils ferment la main) ; derrière : les extenseurs ; sur le côté du pouce : le brachio-radial.',
    role: 'Serrent la prise (barre, kettlebell, corde), plient et tendent le poignet et les doigts.',
    avant: ['M41 169 C35 184 32 204 33 228 L40 230 C42 212 47 192 53 167 C49 163 44 164 41 169 Z'],
    arriere: ['M41 173 C35 186 32 205 33 228 L40 230 C42 212 47 192 53 167 C50 166 46 168 41 173 Z'],
  },

  // ---------------------------------------------------------------- tronc
  {
    id: 'grand-droit', nom: 'Grand droit', zone: 'tronc', alias: ['Abdominaux'],
    ou: 'Les « tablettes de chocolat » : deux bandes verticales au milieu du ventre, du bas des côtes jusqu’au pubis.',
    role: 'Enroule le buste (crunch), relève le bassin (relevé de jambes) et gaine le ventre.',
    avant: ['M98.5 127 L89 127 C88 134 88 140 89 146 L98.5 146 Z', 'M98.5 149 L89 149 C88 156 88 163 88.5 170 L98.5 170 Z', 'M98.5 173 L88.5 173 C88 181 88 189 88.5 196 L98.5 196 Z', 'M98.5 199 L88.5 199 C89 214 92 226 98.5 240 Z'],
  },
  {
    id: 'obliques', nom: 'Obliques', zone: 'tronc',
    ou: 'Sur les côtés du ventre, entre les côtes et le bassin (la « taille »).',
    role: 'Tournent et penchent le buste sur le côté ; ils empêchent aussi le tronc de se tordre.',
    avant: ['M86 127 C80 130 76 136 75 141 L68 149 C70 162 72 176 72 190 C76 203 81 214 87 224 C86 202 86 176 86 150 Z'],
    arriere: ['M74 189 C72 197 70 205 69 213 C75 209 82 206 90 204 C85 199 80 194 74 189 Z'],
  },
  {
    id: 'transverse', nom: 'Transverse', zone: 'tronc', profond: true, alias: ['Gainage'],
    ou: 'Le muscle le plus profond du ventre, sous le grand droit et les obliques : il fait le tour de la taille comme une ceinture.',
    role: 'Rentre le ventre et serre la taille comme une ceinture : c’est le muscle du gainage, il protège le bas du dos.',
    avant: ['M99 150 C90 150 80 154 72 160 C73 180 74 196 78 206 C85 216 92 226 99 232 Z'],
  },
  {
    id: 'lombaires', nom: 'Lombaires', zone: 'tronc',
    ou: 'Deux colonnes de muscles de chaque côté de la colonne vertébrale, surtout dans le bas du dos (érecteurs du rachis).',
    role: 'Redressent le dos et le gardent droit quand on se penche ou qu’on soulève une charge.',
    arriere: ['M98.5 152 L93 156 C91 170 90 185 91 200 C92 210 95 218 98.5 224 Z'],
  },
  {
    id: 'carre-des-lombes', nom: 'Carré des lombes', zone: 'tronc', profond: true,
    ou: 'Au fond du bas du dos, entre la dernière côte et le bassin, à côté des lombaires.',
    role: 'Penche le tronc sur le côté et tient le bassin à niveau (planche latérale, marche avec une charge d’un côté).',
    arriere: ['M91 186 L80 188 L78 212 L91 208 Z'],
  },
  {
    id: 'psoas', nom: 'Psoas', zone: 'tronc', profond: true, alias: ['Fléchisseurs de hanche'],
    ou: 'Muscle profond qui part des vertèbres du bas du dos, traverse le bassin et va jusqu’en haut de la cuisse.',
    role: 'Monte le genou vers la poitrine (fléchisseur de hanche) : montées de genoux, relevés de jambes.',
    avant: ['M96 168 C93 185 90 205 86 222 C84 232 84 242 86 252 L91 250 C91 238 92 228 95 216 C97 200 98 185 98 168 Z'],
  },

  // ---------------------------------------------------------------- bas du corps
  {
    id: 'grands-fessiers', nom: 'Grands fessiers', zone: 'bas', alias: ['Fessiers'],
    ou: 'Les fesses : le plus gros muscle du corps.',
    role: 'Tend la hanche (se relever d’un squat, pousser le bassin vers le haut, sauter, courir).',
    arriere: ['M99.5 212 C90 209 77 212 70 222 C66 235 70 249 79 256 C88 260 95 256 99.5 251 Z'],
  },
  {
    id: 'moyens-fessiers', nom: 'Moyens fessiers', zone: 'bas',
    ou: 'Sur le côté de la hanche, au-dessus et sur le côté du grand fessier.',
    role: 'Écarte la jambe sur le côté et garde le bassin à niveau quand on est sur une jambe.',
    arriere: ['M72 198 C68 205 66 213 67 222 C73 213 82 209 95 208 C88 202 80 199 72 198 Z'],
  },
  {
    id: 'petits-fessiers', nom: 'Petits fessiers', zone: 'bas', profond: true,
    ou: 'Sous le moyen fessier, contre l’os du bassin.',
    role: 'Aide le moyen fessier à écarter la jambe et à tenir le bassin.',
    arriere: ['M76 204 C72 210 70 216 70 222 L78 224 C80 216 84 212 90 210 Z'],
  },
  {
    id: 'tenseur-du-fascia-lata', nom: 'Tenseur du fascia lata', zone: 'bas',
    ou: 'Petit muscle sur le côté et le devant de la hanche, juste sous l’os du bassin.',
    role: 'Aide à écarter la jambe et à la monter vers l’avant ; stabilise le genou par le côté.',
    avant: ['M69 212 C67 221 66 231 67 241 L73 238 C74 229 74 220 73 211 Z'],
  },
  {
    id: 'quadriceps', nom: 'Quadriceps', zone: 'bas',
    ou: 'Sur le devant de la cuisse, de la hanche au genou (4 muscles).',
    role: 'Tend le genou (se relever d’un squat, sauter, pousser) ; une de ses parties aide aussi à monter la cuisse.',
    traits: { avant: ['M80 237 C78 262 79 291 83 315', 'M88 241 C90 263 90 290 89 316'] },
    avant: ['M75 230 C70 252 70 287 74 312 C80 320 89 320 95 313 C96 296 95 276 93 258 C90 246 83 235 75 230 Z'],
  },
  {
    id: 'adducteurs', nom: 'Adducteurs', zone: 'bas',
    ou: 'Sur l’intérieur de la cuisse, entre le pubis et le genou.',
    role: 'Serrent les jambes l’une contre l’autre et stabilisent le bassin (squat sumo, fentes latérales).',
    avant: ['M90 238 C95 240 99 244 99.5 250 C99 268 98 284 96 298 C95 282 94 268 93 256 C92 249 91 243 90 238 Z'],
    arriere: ['M97 254 C99 262 99 274 98 288 C97 278 96 268 95 258 Z'],
  },
  {
    id: 'ischio-jambiers', nom: 'Ischio-jambiers', zone: 'bas',
    ou: 'Sur l’arrière de la cuisse, des fesses jusqu’au genou (3 muscles).',
    role: 'Plient le genou et tendent la hanche (soulevé de terre jambes tendues, pont, sprint).',
    traits: { arriere: ['M85 263 C85 282 85 300 86 320'] },
    arriere: ['M74 259 C72 280 74 300 78 318 L86 321 L94 318 C96 300 97 280 95 259 C88 262 80 262 74 259 Z'],
  },
  {
    id: 'mollets', nom: 'Mollets', zone: 'bas', alias: ['Jumeaux'], inclut: ['soleaire'],
    ou: 'Sur l’arrière de la jambe, entre le genou et le talon (les jumeaux, avec le soléaire en dessous : le « triceps sural »).',
    role: 'Montent sur la pointe des pieds et donnent l’impulsion pour sauter et courir.',
    avant: ['M92 336 C95 350 95 370 92 390 L88 388 C89 370 89 352 89 338 Z'],
    arriere: ['M77 330 C72 345 73 362 77 375 C81 379 85 377 87 372 L88 334 C84 330 80 329 77 330 Z', 'M89.5 334 L89.5 372 C92 378 95 375 96 368 C97 355 96 342 93 332 Z'],
  },
  {
    id: 'soleaire', nom: 'Soléaire', zone: 'bas',
    ou: 'Sous les jumeaux, dans le bas du mollet ; on le voit dépasser de chaque côté, au-dessus du tendon d’Achille.',
    role: 'Monte sur la pointe des pieds, surtout genoux pliés, et tient l’équilibre debout.',
    arriere: ['M77 378 C78 390 80 401 83 410 L91 410 C93 400 95 388 95 373 C91 380 82 382 77 378 Z'],
  },
  {
    id: 'tibial-anterieur', nom: 'Tibial antérieur', zone: 'bas',
    ou: 'Sur le devant de la jambe, juste à côté de l’os du tibia.',
    role: 'Relève la pointe du pied et amortit la réception des sauts.',
    avant: ['M76 334 C76 360 78 390 82 413 L86 411 C84 390 83 360 83 334 Z'],
  },
  {
    id: 'tibial-posterieur', nom: 'Tibial postérieur', zone: 'bas', profond: true,
    ou: 'Au plus profond du mollet, contre les os de la jambe ; son tendon passe derrière la cheville, côté intérieur.',
    role: 'Tient la voûte du pied et aide à monter sur la pointe des pieds.',
    arriere: ['M86 340 C85 360 85 385 88 412 L91 412 C91 385 91 360 90 340 Z'],
  },
  {
    id: 'flechisseurs-des-orteils', nom: 'Fléchisseurs des orteils', zone: 'bas', profond: true,
    ou: 'Au fond du mollet, sous le soléaire ; leurs tendons passent sous le pied jusqu’aux orteils.',
    role: 'Plient les orteils et aident à pousser le sol avec l’avant du pied (sauts, appuis).',
    arriere: ['M81 350 C80 370 81 392 84 414 L87 414 C85 392 84 370 84 350 Z', 'M93 350 C94 372 94 394 92 414 L94 414 C96 394 97 372 96 350 Z'],
  },
  {
    id: 'muscles-du-pied', nom: 'Muscles du pied', zone: 'bas', profond: true,
    ou: 'Sous le pied, dans la voûte plantaire.',
    role: 'Tiennent la voûte du pied et aident l’équilibre et la propulsion.',
    arriere: ['M80 428 C79 434 78 438 80 441 L95 441 C96 436 95 431 94 428 Z'],
  },
];

/** Noms du champ « muscles » qui ne sont pas un muscle précis : pas sur le schéma. */
export const HORS_SCHEMA = ['Tout le corps', 'Cœur et souffle', 'Jambes'];
