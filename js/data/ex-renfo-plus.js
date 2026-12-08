// Renforcement musculaire : exercices ajoutés le 08/12/2026, un muscle CIBLÉ par exercice (1er de « muscles »).
// Même forme que les fiches de exercices.js. Animations : js/anims/renfo2.js.
import { TEMPS, RECUP, TEMPO } from './communs.js';

export const RENFO_PLUS = [
  {
    id: 'curl-halteres', nom: 'Curl biceps avec haltères', axe: 'renfo', zone: 'haut', contraction: 'dynamique',
    muscles: ['Biceps', 'Brachial antérieur', 'Avant-bras (brachio-radial)'],
    standards: { depart: 'Debout, un haltère dans chaque main, bras tendus le long du corps, paumes vers l’avant.', atteindre: 'Les haltères arrivent devant les épaules, coudes toujours collés au corps.', arrivee: 'Redescendre lentement jusqu’aux bras tendus.' },
    consignes: ['Coudes collés aux côtes : seuls les avant-bras bougent.', 'Souffler en montant, inspirer en descendant.', 'Descente lente (2 secondes).'],
    securite: ['Charge légère au début (2 à 5 kg) : le geste doit rester propre jusqu’à la dernière répétition.', 'Genoux légèrement fléchis, ventre serré, le dos ne se balance pas.'],
    erreur: 'Balancer le buste en arrière pour lancer l’haltère.',
    parametres: [
      TEMPS, RECUP, TEMPO,
      { p: 'Charge', moins: 'Haltères légers (2 kg)', plus: 'Haltères plus lourds (6 à 8 kg)' },
      { p: 'Prise', moins: 'Les deux bras en même temps', plus: 'Un bras après l’autre, pause de 2 s en haut' },
      { p: 'Variante', moins: 'Paumes vers l’avant (biceps)', plus: 'Prise « marteau », paumes face à face (brachio-radial, avant-bras)' },
    ],
    anim: 'curl-halteres',
  },
];
