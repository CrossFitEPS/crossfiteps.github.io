// Registre de toutes les animations : identifiant → définition (images clés + matériel).
// Chaque fichier d'axe exporte DEFS = { identifiant: () => définition }.
import { DEFS as CARDIO } from './cardio.js';
import { DEFS as RENFO } from './renfo.js';
import { DEFS as STREET } from './street.js';
import * as R from './renversements.js';

const defs = {
  ...CARDIO,
  ...RENFO,
  ...STREET,
  // appui tendu renversé au mur (moteur de Gym EPS)
  'atr-face-mur': R.atrFaceMur,
  'atr-dos-mur': R.atrDosMur,
  'atr-tenu': R.atrTenu, // ATR sans le mur, tenu 2 s
  'atr-pompes': R.atrPompes, // ATR push-ups dos au mur
};

const made = new Map();
export function animDef(id) {
  if (made.has(id)) return made.get(id);
  if (!defs[id]) return null;
  const def = defs[id]();
  made.set(id, def);
  return def;
}
export const ANIM_IDS = Object.keys(defs);
export const hasAnim = id => !!defs[id];
