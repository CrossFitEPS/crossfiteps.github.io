// Renforcement musculaire, bas du corps et dos : exercices ajoutés le 08/12/2026, un muscle CIBLÉ par exercice (1er de « muscles »).
// Même forme que les fiches de exercices.js. Animations : js/anims/renfo3.js.
import { TEMPS, RECUP, TEMPO } from './communs.js';

export const RENFO_BAS = [
  {
    id: 'souleve-terre-roumain', nom: 'Soulevé de terre jambes tendues (roumain) avec haltères', axe: 'renfo', zone: 'bas', contraction: 'dynamique',
    muscles: ['Ischio-jambiers', 'Grands fessiers', 'Lombaires (érecteurs du rachis)', 'Avant-bras (fléchisseurs des doigts)'],
    standards: { depart: 'Debout, un haltère dans chaque main devant les cuisses, genoux à peine fléchis, dos plat.', atteindre: 'Les fesses sont parties en arrière, le dos reste plat, les haltères descendent le long des jambes jusqu’à mi-tibia.', arrivee: 'Remonter bien droit en serrant les fesses.' },
    consignes: ['Pousser les fesses en arrière, comme pour fermer une porte avec les fesses.', 'Les haltères restent collés aux jambes, le dos reste plat, le regard devant soi.', 'Souffler en remontant, descendre en 2 secondes.'],
    securite: ['Charge légère au début (2 à 6 kg par haltère) : le dos ne doit jamais s’arrondir.', 'Genoux à peine fléchis et qui ne bougent pas, on s’arrête quand on sent les ischio-jambiers tirer.'],
    erreur: 'Arrondir le dos ou plier les genoux comme pour un squat.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Charge', moins: 'Sans charge ou haltères légers (2 kg)', plus: 'Haltères plus lourds (8 à 10 kg)' },
      { p: 'Amplitude', moins: 'Descendre seulement aux genoux', plus: 'Descendre jusqu’à mi-tibia sans arrondir le dos' },
      { p: 'Appuis', moins: 'Deux pieds au sol', plus: 'Sur une jambe (l’autre jambe tendue derrière)' },
    ],
    anim: 'souleve-terre-roumain',
  },
  {
    id: 'nordic-curl', nom: 'Nordic curl (ischios, avec un camarade)', axe: 'renfo', zone: 'bas', contraction: 'dynamique',
    muscles: ['Ischio-jambiers', 'Grands fessiers', 'Mollets (triceps sural)', 'Grand droit (abdominaux)'],
    standards: { depart: 'À genoux sur un tapis, corps droit des genoux à la tête, un camarade tient les chevilles au sol.', atteindre: 'Le corps bascule lentement vers l’avant, toujours droit, le plus loin possible.', arrivee: 'Se rattraper sur les mains, puis repousser pour revenir à genoux.' },
    consignes: ['Garder le corps droit des genoux à la tête : les fesses ne se plient pas.', 'Freiner la chute le plus longtemps possible avec l’arrière des cuisses.', 'Le camarade tient les chevilles sans les écraser, genoux sur un tapis épais.'],
    securite: ['Toujours un tapis épais sous les genoux et les tibias.', 'Se rattraper avec les deux mains avant que la poitrine touche le sol, mains à plat.', 'Exercice difficile : commencer par une petite inclinaison, arrêter en cas de douleur à l’arrière de la cuisse.'],
    erreur: 'Plier les hanches (fesses en arrière) pour descendre : l’exercice ne travaille plus les ischio-jambiers.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Amplitude', moins: 'Basculer seulement un peu (30°), se rattraper tôt', plus: 'Descendre le plus bas possible avant de se rattraper' },
      { p: 'Aide des bras', moins: 'Se repousser fort avec les mains pour remonter', plus: 'Remonter en poussant le moins possible avec les mains' },
      { p: 'Descente', moins: 'Chute rapide, puis remontée aidée', plus: 'Descente très lente (5 secondes)' },
    ],
    anim: 'nordic-curl',
  },
  {
    id: 'abduction-hanche', nom: 'Abduction de hanche couché sur le côté', axe: 'renfo', zone: 'bas', contraction: 'dynamique',
    muscles: ['Moyens fessiers', 'Petits fessiers', 'Tenseur du fascia lata'],
    standards: { depart: 'Couché sur le côté, tête sur le bras du dessous, jambes tendues dans l’alignement du corps.', atteindre: 'La jambe du dessus monte à environ 40°, le pied reste vers l’avant (pas vers le plafond).', arrivee: 'Redescendre lentement, sans poser la jambe.' },
    consignes: ['Le corps ne roule pas en arrière : bassin et épaules empilés.', 'Monter la jambe sans tourner le pied vers le plafond.', 'Descente lente (2 secondes), puis changer de côté.'],
    securite: ['Mouvement lent, sans balancer la jambe.', 'Tapis sous le corps, la main du dessus posée devant la poitrine pour tenir l’équilibre.'],
    erreur: 'Faire rouler le bassin en arrière et monter la jambe plus haut que le corps ne le permet.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Amplitude', moins: 'Petite montée (20°)', plus: 'Monter à 45° et tenir 2 secondes en haut' },
      { p: 'Charge', moins: 'Sans charge', plus: 'Élastique autour des cuisses ou lest léger à la cheville' },
      { p: 'Jambe d’appui', moins: 'Jambe du dessous fléchie pour mieux tenir', plus: 'Les deux jambes tendues' },
    ],
    anim: 'abduction-hanche',
  },
  {
    id: 'mollets-marche', nom: 'Extensions des mollets sur une marche, une jambe', axe: 'renfo', zone: 'bas', contraction: 'dynamique',
    muscles: ['Mollets (triceps sural)', 'Soléaire', 'Jumeaux (gastrocnémiens)', 'Tibial postérieur'],
    standards: { depart: 'Sur une jambe, l’avant du pied sur le bord d’une marche, talon dans le vide, une main au mur.', atteindre: 'Monter sur la pointe du pied le plus haut possible.', arrivee: 'Redescendre lentement : le talon passe sous le niveau de la marche.' },
    consignes: ['Jambe d’appui tendue, genou bloqué doucement, le corps reste droit.', 'Monter le plus haut possible, tenir 1 seconde en haut.', 'Descendre en 2 secondes, talon sous la marche.'],
    securite: ['Une main au mur ou à une barre solide pour l’équilibre.', 'Marche stable, antidérapante, de 15 à 20 cm.', 'Pied bien posé sur le bord, pas sur le talon seul.'],
    erreur: 'Faire des petits rebonds sans descendre le talon sous la marche.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Appuis', moins: 'Les deux jambes en même temps', plus: 'Une seule jambe' },
      { p: 'Charge', moins: 'Sans charge', plus: 'Un haltère dans la main libre' },
      { p: 'Position du genou', moins: 'Genou tendu (jumeaux)', plus: 'Genou légèrement fléchi (soléaire)' },
    ],
    anim: 'mollets-marche',
  },
  {
    id: 'extension-dos-banc', nom: 'Extension du dos sur un banc (lombaires)', axe: 'renfo', zone: 'tronc', contraction: 'dynamique',
    muscles: ['Lombaires (érecteurs du rachis)', 'Grands fessiers', 'Ischio-jambiers', 'Carré des lombes'],
    standards: { depart: 'Allongé sur le ventre sur un banc, bassin au bord, buste dans le vide vers le sol, un camarade tient les chevilles.', atteindre: 'Remonter le buste jusqu’à l’alignement avec les jambes (pas plus haut).', arrivee: 'Redescendre lentement, dos plat.' },
    consignes: ['Dos plat, le regard vers le sol (la nuque reste dans l’alignement).', 'S’arrêter quand le corps est en ligne droite : ne pas se cambrer.', 'Descente lente (2 secondes), souffler en montant.'],
    securite: ['Banc stable et solide, le camarade tient les chevilles ou les cale sous un support.', 'Ne pas dépasser l’alignement : se cambrer fait mal au bas du dos.', 'Bras croisés sur la poitrine ou le long du corps, jamais de charge.'],
    erreur: 'Monter le buste trop haut en cambrant le bas du dos.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Position des bras', moins: 'Bras le long du corps', plus: 'Bras croisés sur la poitrine ou mains derrière la tête' },
      { p: 'Amplitude', moins: 'Descendre seulement à 20° sous l’horizontale', plus: 'Descendre le plus bas possible sans arrondir le dos' },
      { p: 'Tenue', moins: 'Aucune pause', plus: 'Tenir 2 secondes en haut, descente en 3 secondes' },
    ],
    anim: 'extension-dos-banc',
  },
];
