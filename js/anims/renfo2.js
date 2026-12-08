// Renforcement musculaire, exercices avec charges (haltères…) ajoutés le 08/12/2026 : un muscle ciblé par exercice.
// Charges tenues : `charges` dans la définition (voir js/engine/charges.js).
import { KW } from './pose.js';
import { ST } from './blocks.js';

/** Répète un aller-retour n fois : posA (départ) ↔ posB, durées aller / retour, pauses. */
export function repetitions(posA, posB, { n = 2, t0 = 0.5, aller = 0.8, retour = 0.9, pauseB = 0.15, pauseA = 0.25, labels = {}, opts = {} } = {}) {
  const keys = [KW(0, posA, { label: labels.depart, ...opts }), KW(t0, posA)];
  let t = t0;
  for (let i = 0; i < n; i++) {
    keys.push(KW(t + aller, posB, i === 0 && labels.aller ? { label: labels.aller } : {}));
    keys.push(KW(t + aller + pauseB, posB));
    keys.push(KW(t + aller + pauseB + retour, posA, i === 0 && labels.retour ? { label: labels.retour } : {}));
    t += aller + pauseB + retour;
    keys.push(KW(t + pauseA, posA));
    t += pauseA;
  }
  return keys;
}

const DEBOUT = { ...ST, hpa: 6, sha: 8 };

export const DEFS = {
  // ---- Curl biceps (haltères) : coudes collés au corps, seuls les avant-bras montent
  'curl-halteres': () => ({
    keys: repetitions({ ...DEBOUT, ar: 2, fa: 8, wr: 0 }, { ...DEBOUT, ar: 6, fa: 150, wr: 0 }, {
      labels: { depart: 'Debout, un haltère dans chaque main, bras tendus, paumes vers l’avant', aller: 'Plier les coudes : les haltères montent vers les épaules, coudes collés au corps', retour: 'Redescendre lentement jusqu’aux bras tendus' },
    }),
    charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
    thumb: 1.3,
  }),
};
