// Renforcement musculaire, exercices avec charges (haltères…) ajoutés le 08/12/2026 : un muscle ciblé par exercice.
// Charges tenues : `charges` dans la définition (voir js/engine/charges.js).
import { KW } from './pose.js';
import { ST } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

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

// ---- Outils : appui d'une main et d'un genou sur un banc (rowing un bras, kickback triceps)
const D = 180 / Math.PI;
const UA = 0.27, FA = 0.24; // bras, avant-bras (m)
/** Angles (vus de profil) du bras pour aller de l'épaule au poignet : (dx vers l'avant, dy vers le haut), coude vers l'arrière / le haut. */
function bras(dx, dy) {
  const d = Math.min(Math.hypot(dx, dy), UA + FA - 0.003);
  const phi = Math.atan2(dx, -dy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (UA * UA + d * d - FA * FA) / (2 * UA * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (FA * FA + d * d - UA * UA) / (2 * FA * d)))) * D;
  return { ar: phi - beta, fa: phi + gam };
}
/** Positions (m) des points du squelette, racine en (0, 1, 0). */
const mesure = p => fk({ ...REST, ...KW(0, p).c }, [0, 1, 0], {}).P;
const BANC_H = 0.4;
/** Banc : posé sur le sol mais non solide (le moteur place le corps par le pied au sol) ; deco = les mains peuvent s'y poser (plant + pinAir). */
const banc = (x0, x1, z0, z1, deco = true) => ({ k: 'box', x0, x1, z0, z1, h: BANC_H, color: '#b45309', solid: false, ...(deco ? { deco: true } : {}) });

// Genou et main gauches sur le banc (côté éloigné de la caméra), pied droit au sol, bras droit au travail, dos plat horizontal. Le bras d'appui est calculé pour que le poignet soit sur le banc.
const APPUI = { ...ST, lean: 90, T: 90, thL: 0, snL: -90, anL: 80, fL: 0, hL: 1, thR: 25, snR: 5, hpa: 6, sha: 8, nk: -15, wrL: 90 };
const APPUI_BRAS = (() => {
  let a = { arL: 0, faL: 0 };
  for (let i = 0; i < 4; i++) {
    const P = mesure({ ...APPUI, ...a });
    const sol = Math.min(P.toR[1] - 0.016, P.heR[1] - 0.024);
    const b = bras(0.05, sol + BANC_H + 0.03 - P.shL[1]);
    a = { arL: b.ar, faL: b.fa };
  }
  return a;
})();
const BANC_APPUI = [banc(-0.4, 0.75, -0.3, 0)];
const APPUI_PLANT = { plant: ['handL', 'footR'] };

// ---- Assis sur un banc (triceps nuque, flexion du poignet)
const ASSIS = { ...ST, ar: undefined, fa: undefined, lean: 0, T: 0, th: 90, sn: 0, hpa: 6, nk: 0 };
const BANC_ASSIS = [banc(-0.2, 0.2, -0.3, 0.3, false)];

// ---- Allongé au sol sur le dos, genoux fléchis, pieds à plat
const COUCHE = { ...ST, ar: undefined, fa: undefined, lean: -90, T: -90, th: 152, sn: 0, ff: 1, hf: 0, nk: 10, hpa: 6 };

export const DEFS = {
  // ---- Curl biceps (haltères) : coudes collés au corps, seuls les avant-bras montent
  'curl-halteres': () => ({
    keys: repetitions({ ...DEBOUT, ar: 2, fa: 8, wr: 0 }, { ...DEBOUT, ar: 6, fa: 150, wr: 0 }, {
      labels: { depart: 'Debout, un haltère dans chaque main, bras tendus, paumes vers l’avant', aller: 'Plier les coudes : les haltères montent vers les épaules, coudes collés au corps', retour: 'Redescendre lentement jusqu’aux bras tendus' },
    }),
    charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
    thumb: 1.3,
  }),

  // ---- Développé couché au sol : les coudes (à 45° du corps) touchent le sol, les haltères repartent au-dessus de la poitrine
  'developpe-couche-halteres': () => ({
    keys: repetitions({ ...COUCHE, ar: 180, fa: 180, sha: 8 }, { ...COUCHE, shR: [-27, 44, -19], shL: [-27, 44, 19], el: 109 }, {
      aller: 1.0, retour: 0.9,
      labels: { depart: 'Allongé sur le dos, genoux fléchis, haltères au-dessus de la poitrine, bras tendus', aller: 'Descendre : les coudes (à 45° du corps) touchent le sol', retour: 'Repousser les haltères jusqu’aux bras tendus' },
    }),
    charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
    thumb: 1.3,
  }),

  // ---- Élévations latérales : bras presque tendus, montée jusqu'à l'horizontale
  'elevations-laterales': () => ({
    keys: repetitions({ ...DEBOUT, ar: 0, fa: 8, sha: 7 }, { ...DEBOUT, ar: 0, fa: 8, sha: 88 }, {
      aller: 0.9, retour: 1.1,
      labels: { depart: 'Debout, un haltère dans chaque main le long du corps', aller: 'Lever les bras sur les côtés jusqu’à l’horizontale, coudes à peine fléchis', retour: 'Redescendre lentement, sans balancer le buste' },
    }),
    charges: [{ k: 'haltere', main: 'R', axe: 'avant' }, { k: 'haltere', main: 'L', axe: 'avant' }],
    thumb: 1.3,
  }),

  // ---- Rowing un bras : genou et main droits sur le banc, le bras gauche tire l'haltère vers la hanche
  'rowing-un-bras': () => ({
    keys: repetitions({ ...APPUI, ...APPUI_BRAS, arR: 2, faR: 2, shaR: 10 }, { ...APPUI, ...APPUI_BRAS, arR: -80, faR: -5, shaR: 10 }, {
      aller: 0.9, retour: 1.0, opts: APPUI_PLANT,
      labels: { depart: 'Un genou et une main sur le banc, dos plat, l’autre bras tendu tient l’haltère', aller: 'Tirer l’haltère vers la hanche, coude le long du corps', retour: 'Redescendre lentement, bras tendu' },
    }),
    props: BANC_APPUI, pinAir: ['handL'],
    charges: [{ k: 'haltere', main: 'R' }],
    thumb: 1.4,
  }),

  // ---- Kickback triceps : même appui, le coude reste haut, seul l'avant-bras s'étend vers l'arrière
  'kickback-triceps': () => ({
    keys: repetitions({ ...APPUI, ...APPUI_BRAS, arR: -86, faR: 2, shaR: 12 }, { ...APPUI, ...APPUI_BRAS, arR: -86, faR: -84, shaR: 12 }, {
      aller: 0.8, retour: 0.9, opts: APPUI_PLANT,
      labels: { depart: 'Un genou et une main sur le banc, dos plat, coude collé au corps plié à 90°', aller: 'Étendre l’avant-bras vers l’arrière jusqu’au bras tendu, le coude ne bouge pas', retour: 'Revenir à 90° lentement' },
    }),
    props: BANC_APPUI, pinAir: ['handL'],
    charges: [{ k: 'haltere', main: 'R' }],
    thumb: 1.3,
  }),

  // ---- Extension des triceps derrière la nuque : assis, un haltère tenu à deux mains au-dessus de la tête
  'extension-triceps-nuque': () => ({
    keys: repetitions({ ...ASSIS, shR: [178, -12, 0], shL: [178, -12, 0], el: 2 }, { ...ASSIS, shR: [176, -10, 0], shL: [176, -10, 0], el: 140, nk: 12 }, {
      aller: 1.0, retour: 0.9,
      labels: { depart: 'Assis sur un banc, un haltère tenu à deux mains au-dessus de la tête, bras tendus', aller: 'Plier les coudes : l’haltère descend derrière la nuque, coudes vers le plafond', retour: 'Tendre les bras sans bouger les coudes' },
    }),
    props: BANC_ASSIS,
    charges: [{ k: 'haltere', main: 'R', axe: 'avantbras' }],
    thumb: 1.3,
  }),

  // ---- Haussements d'épaules : bras tendus, seules les épaules montent vers les oreilles (canal elv, en cm)
  'haussement-epaules': () => ({
    keys: repetitions({ ...DEBOUT, ar: 0, fa: 4, sha: 10, elv: 0 }, { ...DEBOUT, ar: 0, fa: 4, sha: 10, elv: 8, nk: 6 }, {
      aller: 0.6, pauseB: 0.9, retour: 0.8,
      labels: { depart: 'Debout, un haltère dans chaque main, bras tendus le long du corps', aller: 'Monter les épaules vers les oreilles, bras tendus, et tenir 1 seconde', retour: 'Redescendre lentement les épaules' },
    }),
    charges: [{ k: 'haltere', main: 'R', axe: 'avant' }, { k: 'haltere', main: 'L', axe: 'avant' }],
    thumb: 1.3,
  }),

  // ---- Flexions du poignet : avant-bras posés sur les cuisses, les mains dépassent des genoux
  'flexion-poignet': () => ({
    keys: repetitions({ ...ASSIS, T: 50, nk: -25, hpa: 10, ar: 10, fa: 90, wr: -50 }, { ...ASSIS, T: 50, nk: -25, hpa: 10, ar: 10, fa: 90, wr: 60 }, {
      aller: 0.8, retour: 0.9,
      labels: { depart: 'Assis, avant-bras posés sur les cuisses, paumes vers le haut, haltères au bout des doigts', aller: 'Plier les poignets : les haltères montent, les avant-bras ne bougent pas', retour: 'Redescendre lentement' },
    }),
    props: BANC_ASSIS,
    charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
    thumb: 1.3,
  }),
};
