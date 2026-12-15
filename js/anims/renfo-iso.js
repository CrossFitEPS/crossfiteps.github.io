// Renforcement musculaire, isométrie (tenues) : un exercice isométrique par muscle (demande de Gabin 15/12/2026).
// Charges tenues : `charges` (js/engine/charges.js). Modèles : renfo2.js (repetitions, haltères), renfo3.js, renfo.js, street.js (pompe, dips).
// Forme commune : on se met en position (1 s), on TIENT immobile (3 s), on revient (1 s).
import { KW as KW0 } from './pose.js';
import { ST, HANDS, ALL4 } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

/** KW, mais l'épaule est donnée sans repli à -90° : un bras qui part loin derrière (dips, pompe) ne fait plus un tour complet entre deux images. */
const KW = (t, p, o = {}) => KW0(t, p.ar === undefined ? p : { ...p, ar: undefined, fa: undefined, sh: [p.ar + (p.T ?? 0), p.sha ?? 6, 0], el: p.fa - p.ar }, o);

const DEBOUT = { ...ST, hpa: 6, sha: 8 };
const HALT = [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }];
const HALT_AV = [{ k: 'haltere', main: 'R', axe: 'avant' }, { k: 'haltere', main: 'L', axe: 'avant' }];
const facile = x => 0.5 - 0.5 * Math.cos(Math.PI * x);

/** Tenue simple : posture A (départ) → B (tenue 3 s) → A. Une seule clé suffit quand les angles s'interpolent proprement. */
function tenue(A, B, { depart, aller, tenir = 'Tenir immobile environ 3 secondes, en respirant', retour, opts = {}, fin = 0.35 } = {}) {
  return [
    KW(0, A, { label: depart, ...opts }), KW(0.3, A),
    KW(1.3, B, { label: aller }),
    KW(4.3, B, { label: tenir }),
    KW(5.3, A, { label: retour }),
    KW(5.3 + fin, A),
  ];
}

/** Tenue en plusieurs images (mouvement mesuré par posAt(u), u = 0 départ … 1 tenue) : les angles sont interpolés un par un entre deux clés, donc on échantillonne. */
function tenueU(posAt, { depart, aller, tenir = 'Tenir immobile environ 3 secondes, en respirant', retour, opts = {}, n = 6, d = 1.0, uMax = 1 } = {}) {
  const keys = [KW(0, posAt(0), { label: depart, ...opts }), KW(0.3, posAt(0))];
  let t = 0.3;
  for (let k = 1; k <= n; k++) keys.push(KW(t + d * k / n, posAt(uMax * facile(k / n)), k === n ? { label: aller } : {}));
  t += d;
  keys.push(KW(t + 3, posAt(uMax), { label: tenir }));
  t += 3;
  for (let k = 1; k <= n; k++) keys.push(KW(t + d * k / n, posAt(uMax * (1 - facile(k / n))), k === n ? { label: retour } : {}));
  t += d;
  keys.push(KW(t + 0.35, posAt(0)));
  return keys;
}

// ---- Outils de calcul des bras (voir street.js / renfo2.js)
const D = 180 / Math.PI;
const UA = 0.27, FA = 0.24; // bras, avant-bras (m)
/** Angles (vus de profil) du bras pour aller de l'épaule au poignet : (dx vers l'avant, dy vers le haut). */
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
const banc = (x0, x1, z0, z1, h = BANC_H, deco = true) => ({ k: 'box', x0, x1, z0, z1, h, color: '#b45309', solid: false, ...(deco ? { deco: true } : {}) });

// ---- 1. Pont fessier tenu : épaules au sol, bassin levé, épaules - bassin - genoux alignés
const PF_DN = { ...ST, hpa: 5, lean: -90, T: -90, th: 152, sn: 0, ar: 90, fa: 90, hf: 1, nk: 10, an: 0, ff: 1 };
const PF_UP = { ...ST, hpa: 5, lean: -112, T: -116, th: 116, sn: 0, ar: 90, fa: 90, hf: 1, nk: 35, an: 0, ff: 1 };
const pontFessierTenu = () => ({
  keys: tenue(PF_DN, PF_UP, {
    depart: 'Allongé sur le dos, épaules au sol, genoux fléchis, pieds à plat',
    aller: 'Monter le bassin : épaules - bassin - genoux alignés, fesses serrées',
    tenir: 'Tenir en haut environ 3 secondes, fesses serrées',
    retour: 'Redescendre doucement',
  }),
  thumb: 2.4,
});

// ---- 2. Pont ischio tenu : talons sur un banc bas, jambes presque tendues, bassin levé
// Les poses sont calculées sur le squelette : le talon doit rester à la hauteur du banc (pinAir), les épaules sont au sol.
const PI_BASE = { ...ST, hpa: 5, ar: 90, fa: 90, sha: 10, hf: 1, ff: 0, an: -25 };
const PI_DN = { ...PI_BASE, nk: 10, lean: -90, T: -90, th: 110, sn: 108 };
const PI_UP = { ...PI_BASE, nk: 30, lean: -123, T: -123, th: 94, sn: 94 };
const pontIschioTenu = () => ({
  keys: tenue(PI_DN, PI_UP, {
    depart: 'Allongé sur le dos, talons sur un banc bas, jambes presque tendues',
    aller: 'Monter le bassin en poussant les talons dans le banc : épaules - bassin - talons alignés',
    tenir: 'Tenir en haut environ 3 secondes, bassin haut',
    retour: 'Redescendre doucement',
    opts: { plant: ['footR', 'footL'] },
  }),
  props: [banc(0.5, 1.05, -0.3, 0.3, 0.36)],
  pinAir: ['footR', 'footL'],
  thumb: 2.4,
});

// ---- 3. Abduction tenue sur le côté : jambe du dessus tendue, levée à 35° et tenue
const COTE = { ...ST, yaw: 90, lean: 90, T: 90, th: -90, sn: -90, hpa: 0, nk: 0, an: 10, ff: 0, shR: [170, 10, 0], elR: 20, shL: [30, 35, 0], elL: 115 };
const abductionTenue = () => ({
  keys: tenue({ ...COTE, hpaL: -2 }, { ...COTE, hpaL: -35 }, {
    depart: 'Couché sur le côté, tête sur le bras, jambes tendues dans l’alignement du corps',
    aller: 'Lever la jambe du dessus à environ 35°, pointe du pied vers l’avant',
    tenir: 'Tenir la jambe en l’air environ 3 secondes, sans tourner le bassin',
    retour: 'Redescendre lentement, sans poser la jambe',
  }),
  thumb: 2.4,
});

// ---- 4. Tenue sur la pointe des pieds : talons levés au maximum
const pointeTenue = () => ({
  keys: tenue({ ...DEBOUT, ar: 3, fa: 8, anR: 0, anL: 0 }, { ...DEBOUT, ar: 3, fa: 8, anR: 66, anL: 66, fR: 0, fL: 0 }, {
    depart: 'Debout, pieds largeur de hanches, bras le long du corps',
    aller: 'Monter sur la pointe des pieds le plus haut possible',
    tenir: 'Tenir en haut environ 3 secondes, sans trembler',
    retour: 'Redescendre doucement les talons',
  }),
  thumb: 2.4,
});

// ---- 5. Pompe tenue à mi-hauteur : bras fléchis à 90°, corps gainé
const pompeBase = (ang, o = {}) => ({ lean: 90 - ang, T: 90 - ang, th: ang - 90, sn: ang - 90, sha: 0, wr: 85, hf: 1, ff: 0, an: 42 + ang, nk: -8, ...o });
function pompeCible(a, aTop, { ft = 0.016, hw = 0.042, ref = 'toR', ...o } = {}) {
  const rel = ang => { const P = mesure(pompeBase(ang, o)); return [P.shR[0] - P[ref][0], P.shR[1] - P[ref][1]]; };
  const [sx0] = rel(aTop), [sx, sy] = rel(a);
  return [sx0 - sx, hw - ft - sy];
}
const pompePose = (a, aTop, o = {}) => ({ ...pompeBase(a, o), ...bras(...pompeCible(a, aTop, o)), ...o });
function angleHaut(ft, hw, ref = 'toR', o = {}) {
  let lo = 0, hi = 85;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (mesure(pompeBase(m, o)).shR[1] - mesure(pompeBase(m, o))[ref][1] + ft < hw + 0.505) lo = m; else hi = m;
  }
  return lo;
}
/** Angle du corps pour lequel le coude est fléchi à `flex` degrés (recherche entre aTop et 4°). */
function angleCoude(aTop, flex, o = {}) {
  let lo = 4, hi = aTop;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const b = bras(...pompeCible(m, aTop, o));
    if (b.fa - b.ar > flex) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
const pompeTenue = () => {
  const aT = angleHaut(0.016, 0.042), aM = angleCoude(aT, 90);
  return {
    keys: tenueU(u => pompePose(aT + (aM - aT) * u, aT), {
      depart: 'Planche : bras tendus, corps aligné de la tête aux talons',
      aller: 'Descendre à mi-hauteur : coudes fléchis à 90°, vers l’arrière',
      tenir: 'Tenir environ 3 secondes, corps bien gainé',
      retour: 'Repousser jusqu’aux bras tendus',
      opts: { plant: HANDS },
    }),
    thumb: 2.4,
  };
};

// ---- 6. Croix tenue : bras tendus sur les côtés, à l’horizontale, 2 haltères légers
const croixTenue = () => ({
  keys: tenue({ ...DEBOUT, ar: 0, fa: 8, sha: 7 }, { ...DEBOUT, ar: 0, fa: 8, sha: 88 }, {
    depart: 'Debout, un haltère léger dans chaque main le long du corps',
    aller: 'Lever les bras sur les côtés jusqu’à l’horizontale, coudes à peine fléchis',
    tenir: 'Tenir les bras en croix environ 3 secondes',
    retour: 'Redescendre lentement les bras',
  }),
  charges: HALT_AV,
  thumb: 2.4,
});

// ---- 7. Haussement d’épaules tenu : épaules vers les oreilles (canal elv, en cm)
const haussementTenu = () => ({
  keys: tenue({ ...DEBOUT, ar: 0, fa: 4, sha: 10, elv: 0 }, { ...DEBOUT, ar: 0, fa: 4, sha: 10, elv: 8, nk: 6 }, {
    depart: 'Debout, un haltère dans chaque main, bras tendus le long du corps',
    aller: 'Monter les épaules vers les oreilles, bras tendus',
    tenir: 'Tenir les épaules hautes environ 3 secondes',
    retour: 'Redescendre doucement les épaules',
  }),
  charges: HALT_AV,
  thumb: 2.4,
});

// ---- 8. Rowing tenu : genou et main sur le banc, le coude est tiré en haut et tenu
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
const rowingTenu = () => ({
  keys: tenue({ ...APPUI, ...APPUI_BRAS, arR: 2, faR: 2, shaR: 10 }, { ...APPUI, ...APPUI_BRAS, arR: -80, faR: -5, shaR: 10 }, {
    depart: 'Un genou et une main sur le banc, dos plat, l’autre bras tendu tient l’haltère',
    aller: 'Tirer l’haltère vers la hanche, coude le long du corps',
    tenir: 'Tenir le coude en haut environ 3 secondes, omoplate serrée',
    retour: 'Redescendre lentement, bras tendu',
    opts: { plant: ['handL', 'footR'] },
  }),
  props: [banc(-0.4, 0.75, -0.3, 0)],
  pinAir: ['handL'],
  charges: [{ k: 'haltere', main: 'R' }],
  thumb: 2.4,
});

// ---- 9. Curl tenu à 90° : coudes au corps, avant-bras à l’horizontale
const curlTenu = () => ({
  keys: tenue({ ...DEBOUT, ar: 2, fa: 8, wr: 0 }, { ...DEBOUT, ar: 6, fa: 96, wr: 0 }, {
    depart: 'Debout, un haltère dans chaque main, bras tendus, paumes vers l’avant',
    aller: 'Plier les coudes à 90° : avant-bras à l’horizontale, coudes collés au corps',
    tenir: 'Tenir les avant-bras à l’horizontale environ 3 secondes',
    retour: 'Redescendre lentement jusqu’aux bras tendus',
  }),
  charges: HALT,
  thumb: 2.4,
});

// ---- 10. Dips tenu sur un banc : mains sur le bord derrière soi, coudes à 90°
const jambes = (hx, hy, fx, fy) => {
  const T1 = 0.41, T2 = 0.4;
  const d = Math.min(Math.hypot(fx - hx, fy - hy), T1 + T2 - 0.002);
  const phi = Math.atan2(fx - hx, hy - fy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (T1 * T1 + d * d - T2 * T2) / (2 * T1 * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (T2 * T2 + d * d - T1 * T1) / (2 * T2 * d)))) * D;
  return { th: phi + beta, sn: phi - gam };
};
const DIPS_BANC_H = 0.42;
function dipsPose(hx, hy, fx, fy, wx, o = {}) {
  const tb = 4;
  const sx = hx + 0.42 * Math.sin(tb / D), sy = hy + 0.43;
  return { lean: tb, T: tb, ...jambes(hx, hy, fx, fy), ...bras(wx - sx, DIPS_BANC_H + 0.03 - sy), sha: 10, hf: 1, wr: 90, ff: 1, an: 0, nk: 0, ...o };
}
const dipsTenu = () => {
  const fx = -0.35, fy = 0.08, hx0 = -0.72, hy0 = 0.44, hx1 = -0.77, hy1 = 0.31, wx = -0.98;
  const pos = u => dipsPose(hx0 + (hx1 - hx0) * u, hy0 + (hy1 - hy0) * u, fx, fy, wx);
  // u pour lequel le coude est fléchi à 90°
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = pos(m); if (p.fa - p.ar > 90) hi = m; else lo = m; }
  const uM = (lo + hi) / 2;
  return {
    keys: tenueU(pos, {
      uMax: uM,
      depart: 'Dos au banc, mains sur le bord, genoux fléchis, pieds à plat, bras tendus',
      aller: 'Descendre jusqu’à avoir les coudes fléchis à 90°',
      tenir: 'Tenir environ 3 secondes, coudes vers l’arrière, épaules loin des oreilles',
      retour: 'Remonter jusqu’aux bras tendus',
      opts: { plant: HANDS },
    }),
    props: [banc(-1.09, -0.19, -0.3, 0.3, DIPS_BANC_H)],
    pinAir: HANDS,
    thumb: 2.4,
  };
};

// ---- 11. Tenue d’haltères lourdes : debout, bras le long du corps, tenir immobile et gainé
const tenuePrise = () => ({
  keys: tenue({ ...DEBOUT, ar: 4, fa: 8, sha: 8, T: 4, lean: 4, nk: 8 }, { ...DEBOUT, ar: 0, fa: 4, sha: 5, T: 0, lean: 0, nk: 0 }, {
    depart: 'Debout, un haltère lourd dans chaque main, bras le long du corps',
    aller: 'Se grandir, épaules basses et en arrière, ventre serré, prise bien fermée',
    tenir: 'Tenir immobile environ 3 secondes, sans lâcher les haltères',
    retour: 'Se relâcher doucement',
  }),
  charges: HALT_AV,
  thumb: 2.4,
});

export const DEFS = {
  'pont-fessier-tenu': pontFessierTenu,
  'pont-ischio-tenu': pontIschioTenu,
  'abduction-tenue': abductionTenue,
  'pointe-pieds-tenue': pointeTenue,
  'pompe-tenue': pompeTenue,
  'croix-tenue': croixTenue,
  'haussement-tenu': haussementTenu,
  'rowing-tenu': rowingTenu,
  'curl-tenu': curlTenu,
  'dips-tenu': dipsTenu,
  'prise-halteres-tenue': tenuePrise,
};
