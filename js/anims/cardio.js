// Animations de l'axe cardio (voir CLAUDE.md : « Écrire une animation »).
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';

// ------------------------------------------------------------------ positions de base (angles vus de profil)
const ARMS_DOWN = { ar: 6, fa: 12, sha: 6 };
const STAND = { ...ST, ...ARMS_DOWN, x: 0 };
const AIR = { lean: 0, T: 0, th: 0, sn: 0, an: 55, ff: 0, hpa: 0 };               // corps tendu en l'air
const SOFT = { lean: 4, T: 6, th: 14, sn: -2, an: 12, ff: 0.7 };                   // jambes presque tendues à la réception
const DEEP = { lean: 22, T: 30, th: 78, sn: -30, an: 0, ff: 1 };                    // flexion de genoux (amorti)

// ------------------------------------------------------------------ burpees
const SQ_HANDS = { x: -0.1, lean: 42, T: 52, th: 112, sn: -32, hpa: 4, ar: 8, fa: 8, sha: 10, wr: 70, hf: 1, nk: -12, an: 0, ff: 1 };
const PLANK = { x: -0.1, lean: 84, T: 84, th: -66, sn: -66, hpa: 3, ar: 0, fa: 0, sha: 10, wr: 85, hf: 1, nk: -15, an: 55, ff: 0 };
const LYING = { x: -0.1, lean: 90, T: 90, th: -86, sn: -86, hpa: 3, ar: -90, fa: 90, sha: 25, wr: 85, hf: 1, nk: -15, an: 85, ff: 0 };
const PUMP = { x: -0.1, lean: 88, T: 88, th: -87, sn: -87, hpa: 3, ar: -55, fa: 10, sha: 20, wr: 85, hf: 1, nk: -15, an: 60, ff: 0 };
// pieds lancés en arrière : même position que la planche, mais les pieds sont encore en l'air (les mains portent le corps)
const KICK = { ...PLANK, th: -84, sn: -84 };
// jambes repliées sous le bassin, pieds décollés (passage entre l'accroupi et la planche)
const TUCK = { ...PLANK, lean: 66, T: 66, th: 40, sn: -112, an: 50 };
const ONE_BACK = { ...SQ_HANDS, thR: -80, snR: -80, anR: 55, fR: 0 };      // un pied reculé, l'autre sous les mains
const ONE_TUCK = { ...SQ_HANDS, thR: 12, snR: -100, anR: 40, fR: 0 };      // le pied qui part (ou arrive) est replié

/** Saut de fin de burpee : bras au-dessus de la tête, réception souple. */
function burpeeJump(t0) {
  const H = { ar: 178, fa: 178, sha: 10 };
  return [
    KW(0, {}),
    KW(t0, { ...ST, ...AIR, an: 40, ...H, x: 0 }, { label: 'Sauter en tendant le corps, bras au-dessus de la tête', fly: 0, plant: [] }),
    KW(t0 + 0.21, { ...ST, ...AIR, ...H }),
    KW(t0 + 0.37, { ...ST, ...AIR, an: 40, ...H }),
    KW(t0 + 0.43, { ...ST, ...SOFT, ar: 110, fa: 110 }, { land: true, label: 'Réception souple sur l’avant des pieds' }),
    KW(t0 + 0.66, { ...ST, ...DEEP, th: 55, sn: -22, ar: 70, fa: 70 }),
    KW(t0 + 0.85, STAND),
  ];
}

function burpee(variant) {
  const sans = variant === 'sans', pompe = variant === 'pompe';
  const k = [
    KW(0, STAND, { label: 'Départ debout' }),
    KW(0.3, SQ_HANDS, { label: 'S’accroupir, poser les mains au sol', plant: HANDS, drive: true }),
  ];
  let t = 0.3;
  if (sans) {
    // un pied après l'autre
    k.push(KW(t += 0.1, ONE_TUCK, { label: 'Reculer un pied' }));
    k.push(KW(t += 0.11, ONE_BACK));
    k.push(KW(t += 0.11, { ...TUCK, thR: -80, snR: -80, anR: 55, fR: 0 }, { label: 'Reculer l’autre pied' }));
    k.push(KW(t += 0.12, PLANK, { label: 'Planche, bras tendus' }));
  } else {
    k.push(KW(t += 0.1, TUCK, { label: 'Lancer les pieds en arrière' }));
    k.push(KW(t += 0.1, KICK));
    k.push(KW(t += 0.12, PLANK, { label: 'Planche, bras tendus' }));
  }
  if (pompe) {
    k.push(KW(t += 0.06, PLANK));
    k.push(KW(t += 0.34, PUMP, { label: 'Pompe : poitrine près du sol, corps aligné, ventre décollé' }));
    k.push(KW(t += 0.06, PUMP));
    k.push(KW(t += 0.34, PLANK, { label: 'Pousser sur les bras, revenir en planche' }));
  } else {
    k.push(KW(t += 0.06, PLANK));
    k.push(KW(t += 0.36, LYING, { label: 'Descendre jusqu’à s’allonger : poitrine et cuisses au sol' }));
    k.push(KW(t += 0.1, LYING));
    k.push(KW(t += 0.34, PLANK, { label: 'Pousser sur les bras, revenir en planche' }));
  }
  if (sans) {
    k.push(KW(t += 0.12, PLANK));
    k.push(KW(t += 0.11, { ...TUCK, thR: -80, snR: -80, anR: 55, fR: 0 }, { label: 'Ramener un pied sous les mains' }));
    k.push(KW(t += 0.11, ONE_BACK));
    k.push(KW(t += 0.11, ONE_TUCK, { label: 'Ramener l’autre pied' }));
    k.push(KW(t += 0.14, SQ_HANDS));
    k.push(KW(t += 0.3, { ...ST, ...DEEP, th: 50, sn: -20, ar: 90, fa: 90, sha: 20 }, { plant: [], drive: false, label: 'Se relever' }));
    k.push(KW(t += 0.3, { ...ST_UP, an: 30, ff: 0.2 }, { label: 'Finir debout, bras en haut' }));
    k.push(KW(t += 0.3, { ...ST_UP, an: 30, ff: 0.2 }));
    k.push(KW(t += 0.35, STAND));
    return k;
  }
  k.push(KW(t += 0.06, PLANK));
  k.push(KW(t += 0.1, KICK, { label: 'Ramener les pieds sous les mains' }));
  k.push(KW(t += 0.1, TUCK));
  k.push(KW(t += 0.12, SQ_HANDS));
  k.push(KW(t += 0.22, { ...ST, ...DEEP, th: 70, sn: -26, T: 40, lean: 30, ar: 40, fa: 40, sha: 12, hf: 0, wr: 0 }, { plant: [], drive: false, label: 'Se relever' }));
  return chain(k, burpeeJump(0.14));
}

// ------------------------------------------------------------------ mountain climber
function climber() {
  const FWD = { th: 52, sn: -78, an: 20, ff: 0 };
  const BACK = { th: -66, sn: -66, an: 55, ff: 0 };
  const step = right => ({
    lean: 84, T: 84, ar: 0, fa: 0, sha: 10, wr: 85, hf: 1, nk: -15, hpa: 3,
    ...(right ? { thR: FWD.th, snR: FWD.sn, anR: FWD.an, thL: BACK.th, snL: BACK.sn, anL: BACK.an } : { thL: FWD.th, snL: FWD.sn, anL: FWD.an, thR: BACK.th, snR: BACK.sn, anR: BACK.an }),
    ff: 0,
  });
  const k = [
    KW(0, STAND, { label: 'Départ debout' }),
    KW(0.3, SQ_HANDS, { label: 'S’accroupir, poser les mains au sol', plant: HANDS, drive: true }),
    KW(0.64, PLANK, { label: 'Planche : mains sous les épaules, dos plat' }),
    KW(0.9, PLANK),
  ];
  let t = 0.9;
  for (let i = 0; i < 8; i++) {
    t += 0.27;
    k.push(KW(t, step(i % 2 === 0), i === 0 ? { label: 'Le genou passe devant la hanche, on alterne' } : {}));
  }
  k.push(KW(t += 0.27, PLANK, { label: 'Retour en planche' }));
  k.push(KW(t += 0.25, SQ_HANDS, { label: 'Ramener les pieds sous les mains' }));
  k.push(KW(t += 0.3, { ...ST, ...DEEP, th: 70, sn: -26, T: 40, lean: 30, ar: 40, fa: 40, sha: 12, hf: 0, wr: 0 }, { plant: [], drive: false, label: 'Se relever' }));
  k.push(KW(t += 0.4, STAND, { label: 'Debout' }));
  return k;
}

// ------------------------------------------------------------------ sauts sur place (jumping jack, seal jump, corde, squat jump)
// Les bras sont toujours donnés explicitement (ar / fa / sha, ou bien sh / el « bruts » : ar reste indéfini).
const BASE = { ...ST, ar: undefined, fa: undefined, sha: undefined };
const ARMS0 = { ar: 6, fa: 12, sha: 6 };
const lowerLegs = (o = {}) => ({ lean: 0, T: 0, th: 0, sn: 0, hpa: 0, an: 0, ff: 1, ...o });
const hpaOf = p => p.legs.hpa ?? 0;

/**
 * Un saut sur place de la pose « from » à la pose « to » (chacune { legs, arms }).
 * t0 = impulsion, f = durée du vol, dip = durée de l'amorti avant le saut suivant.
 */
function hopTo(t0, f, from, to, { label, landLabel, dip = 0.14, last = false } = {}) {
  const load = { lean: 8, T: 14, th: 30, sn: -22, an: 0, ff: 1 };
  const k = [
    KW(t0, { ...BASE, ...AIR, an: 42, hpa: hpaOf(from), ...from.arms }, { label, fly: 0 }),
    KW(t0 + f * 0.5, { ...BASE, ...AIR, hpa: hpaOf(to), ...to.arms }),
    KW(t0 + f * 0.86, { ...BASE, ...AIR, an: 40, hpa: hpaOf(to), ...to.arms }),
    KW(t0 + f, { ...BASE, ...SOFT, hpa: hpaOf(to), ...to.arms }, { land: true, label: landLabel }),
  ];
  if (!last) k.push(KW(t0 + f + dip, { ...BASE, ...load, hpa: hpaOf(to), ...to.arms }));
  return k;
}

function jumpingJack() {
  const CLOSED = { legs: lowerLegs(), arms: ARMS0 };
  const OPEN = { legs: lowerLegs({ hpa: 16 }), arms: { sh: [0, 165, 0], el: 6, wr: 0 } };
  const k = [KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds joints, bras le long du corps' })];
  let t = 0.3;
  for (let i = 0; i < 3; i++) {
    k.push(...hopTo(t, 0.3, CLOSED, OPEN, { label: 'Sauter : pieds écartés, bras sur les côtés jusqu’au-dessus de la tête', landLabel: 'Réception pieds écartés, bras en haut' }));
    t += 0.56;
    k.push(...hopTo(t, 0.3, OPEN, CLOSED, { label: 'Sauter : pieds joints, bras le long du corps', landLabel: 'Retour pieds joints, bras le long du corps', last: i === 2 }));
    t += 0.56;
  }
  k.push(KW(t - 0.1, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Debout, pieds joints' }));
  return k;
}

function sealJump() {
  const CLOSED = { legs: lowerLegs(), arms: { ar: 88, fa: 88, sha: -7 } };
  const FWD = { legs: lowerLegs(), arms: { ar: 88, fa: 88, sha: 6 } };
  const OPEN = { legs: lowerLegs({ hpa: 16 }), arms: { sh: [0, 90, 0], el: 0, wr: 0 } };
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds joints' }),
    KW(0.3, { ...BASE, ...lowerLegs(), ...FWD.arms }, { label: 'Bras tendus devant, à l’horizontale' }),
  ];
  let t = 0.55;
  for (let i = 0; i < 3; i++) {
    k.push(...hopTo(t, 0.3, i === 0 ? FWD : CLOSED, OPEN, { label: 'Sauter : jambes écartées, bras ouverts à l’horizontale', landLabel: 'Réception jambes écartées, bras à l’horizontale' }));
    t += 0.56;
    k.push(...hopTo(t, 0.3, OPEN, CLOSED, { label: 'Sauter : pieds joints, claquer les mains devant la poitrine', landLabel: 'Pieds joints, mains claquées devant la poitrine', last: i === 2 }));
    t += 0.56;
  }
  k.push(KW(t - 0.1, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Debout' }));
  return k;
}

// ------------------------------------------------------------------ corde à sauter
// Mains à hauteur des hanches, un peu écartées du corps, coudes près du corps ; les poignets font tourner la corde.
const ROPE_ARMS = (v = 0) => ({ ar: 4, fa: 66 + v, sha: 16, wr: 0 });
const ROPE_REST = 60; // corde posée derrière les talons

/** Saut pieds joints : t0 = impulsion, f = durée du vol. */
function ropeJump(t0, f, label) {
  const A = ROPE_ARMS();
  return [
    KW(t0, { ...BASE, ...AIR, an: 45, ...A }, { fly: 0, ...(label ? { label } : {}) }),
    KW(t0 + f * 0.5, { ...BASE, ...AIR, an: 55, ...ROPE_ARMS(6) }),
    KW(t0 + f * 0.86, { ...BASE, ...AIR, an: 40, ...A }),
    KW(t0 + f, { ...BASE, lean: 2, T: 3, th: 8, sn: -2, an: 25, ff: 0, ...A }, { land: true }),
    KW(t0 + f + 0.1, { ...BASE, lean: 4, T: 6, th: 16, sn: -10, an: 18, ff: 0.2, ...ROPE_ARMS(-4) }),
  ];
}

function corde() {
  const f = 0.2, P = 0.5, t0 = 0.95; // 4 sauts d'environ 5 cm (g f² / 8)
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout' }),
    KW(0.5, { ...BASE, ...lowerLegs(), ...ROPE_ARMS() }, { label: 'Corde derrière les talons, coudes près du corps, mains à hauteur des hanches' }),
  ];
  const rope = [[0, ROPE_REST], [t0 + f / 2 - (360 - ROPE_REST) / 720, ROPE_REST]];
  for (let i = 0; i < 4; i++) {
    k.push(...ropeJump(t0 + i * P, f, i === 0 ? 'Petit saut sur l’avant des pieds quand la corde passe' : undefined));
    rope.push([t0 + i * P + f / 2, 360 * (i + 1)]);
  }
  const tEnd = t0 + 3 * P + f + 0.1;
  k.push(KW(tEnd + 0.45, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'On retombe sur l’avant des pieds, la corde continue' }));
  rope.push([t0 + 3 * P + f / 2 + 0.2, 1440 + ROPE_REST]);
  return { keys: k, rope, thumb: t0 + 0.1 };
}

function cordeAlterne() {
  const f = 0.16, g = 0.2, P = f + g, t0 = 0.95, n = 6;
  const A = ROPE_ARMS();
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout' }),
    KW(0.5, { ...BASE, ...lowerLegs(), ...ROPE_ARMS() }, { label: 'Corde derrière les talons' }),
  ];
  const rope = [];
  for (let i = 0; i < n; i++) {
    const R = i % 2 === 0, t = t0 + i * P;
    // s = jambe qui pousse puis se replie, l = jambe qui se prépare à recevoir
    const L = (s, l) => (R ? { thR: s.th, snR: s.sn, anR: s.an, thL: l.th, snL: l.sn, anL: l.an } : { thL: s.th, snL: s.sn, anL: s.an, thR: l.th, snR: l.sn, anR: l.an });
    k.push(KW(t, { lean: 3, T: 4, ...L({ th: 0, sn: 0, an: 48 }, { th: 6, sn: -48, an: 35 }), fR: 0, fL: 0, ...A }, { fly: 0, ...(i === 0 ? { label: 'Un pied après l’autre, comme en courant sur place : un tour de corde par appui' } : {}) }));
    k.push(KW(t + f * 0.5, { lean: 3, T: 4, ...L({ th: -8, sn: -30, an: 50 }, { th: 18, sn: -4, an: 45 }), fR: 0, fL: 0, ...ROPE_ARMS(6) }));
    k.push(KW(t + f, { lean: 4, T: 5, ...L({ th: -4, sn: -52, an: 40 }, { th: 12, sn: 4, an: 18 }), fR: 0.1, fL: 0.1, ...A }, { land: true }));
    rope.push([t + f / 2, 360 * (i + 1)]);
  }
  const tl = t0 + (n - 1) * P + f;
  k.push(KW(tl + 0.3, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Retour debout' }));
  rope.unshift([0, ROPE_REST], [t0 + f / 2 - (360 - ROPE_REST) / 1000, ROPE_REST]);
  rope.push([tl + 0.2, 360 * n + ROPE_REST]);
  return { keys: k, rope, thumb: t0 + 0.1 };
}

function cordeDouble() {
  const f = 0.36, P = 0.9, t0 = 1.05; // 2 sauts d'environ 16 cm, 720° de corde par saut
  const A = ROPE_ARMS();
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout' }),
    KW(0.5, { ...BASE, ...lowerLegs(), ...ROPE_ARMS() }, { label: 'Corde derrière les talons' }),
  ];
  const rope = [[0, ROPE_REST], [t0 + f * 0.3 - 0.4, ROPE_REST]];
  for (let i = 0; i < 2; i++) {
    const t = t0 + i * P;
    k.push(KW(t - 0.25, { ...BASE, lean: 8, T: 12, th: 26, sn: -18, an: 0, ff: 1, ...ROPE_ARMS(-4) }, i === 0 ? { label: 'Fléchir un peu' } : {}));
    k.push(KW(t, { ...BASE, ...AIR, an: 45, ...A }, { fly: 0, ...(i === 0 ? { label: 'Saut plus haut : la corde passe deux fois sous les pieds' } : {}) }));
    k.push(KW(t + f * 0.5, { ...BASE, ...AIR, an: 58, ...ROPE_ARMS(8) }));
    k.push(KW(t + f * 0.86, { ...BASE, ...AIR, an: 40, ...A }));
    k.push(KW(t + f, { ...BASE, lean: 3, T: 5, th: 10, sn: -2, an: 25, ff: 0, ...A }, { land: true }));
    k.push(KW(t + f + 0.14, { ...BASE, lean: 8, T: 12, th: 26, sn: -18, an: 6, ff: 0.5, ...ROPE_ARMS(-4) }));
    // deux passages sous les pieds pendant le vol (multiples de 360)
    rope.push([t + f * 0.3, 720 * i + 360], [t + f * 0.72, 720 * i + 720]);
  }
  const tl = t0 + P + f;
  k.push(KW(tl + 0.55, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Retour debout' }));
  rope.push([tl + 0.25, 1440 + ROPE_REST]);
  return { keys: k, rope, thumb: t0 + 0.15 };
}

// ------------------------------------------------------------------ squat jump
function squatJump() {
  const DOWN = { lean: 30, T: 42, th: 90, sn: -34, hpa: 5, an: 0, ff: 1, nk: -8, ar: -48, fa: -48, sha: 8, wr: 0 };
  const UPA = { ar: 178, fa: 178, sha: 10 };
  const jump = (t, label) => [
    KW(t, { ...BASE, ...AIR, an: 40, hpa: 3, ...UPA }, { label, fly: 0 }),
    KW(t + 0.26, { ...BASE, ...AIR, an: 58, hpa: 0, ...UPA }),
    KW(t + 0.44, { ...BASE, ...AIR, an: 40, hpa: 3, ar: 150, fa: 150, sha: 12 }),
    KW(t + 0.52, { ...BASE, ...SOFT, hpa: 4, ar: 100, fa: 100, sha: 10 }, { land: true, label: 'Réception souple : on redescend en squat' }),
    KW(t + 0.8, { ...BASE, ...DOWN }),
  ];
  return [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds largeur d’épaules' }),
    KW(0.6, { ...BASE, ...DOWN }, { label: 'Descendre : cuisses parallèles au sol, bras en arrière, genoux dans l’axe des pieds' }),
    KW(0.78, { ...BASE, ...DOWN }),
    ...jump(1.0, 'Pousser fort et sauter en hauteur, bras vers le haut'),
    KW(2.0, { ...BASE, ...DOWN }),
    ...jump(2.18, 'Pousser fort et sauter en hauteur, bras vers le haut'),
    KW(3.4, { ...BASE, lean: 14, T: 20, th: 45, sn: -22, hpa: 3, an: 0, ff: 1, ar: 40, fa: 40, sha: 8 }),
    KW(3.8, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Se relever' }),
  ];
}

// ------------------------------------------------------------------ courses sur place avancées : montées de genoux, talons-fesses
// Course pilotée (drive + canal x) avec une petite suspension à chaque pas : appui, poussée (envol), réception sur l'autre jambe.
const side = (A, a, b) => (A === 'R'
  ? { thR: a.th, snR: a.sn, anR: a.an, fR: a.ff ?? 0, thL: b.th, snL: b.sn, anL: b.an, fL: b.ff ?? 0 }
  : { thL: a.th, snL: a.sn, anL: a.an, fL: a.ff ?? 0, thR: b.th, snR: b.sn, anR: b.an, fR: b.ff ?? 0 });
const armsOf = (A, fwd, back) => (A === 'R' ? { arR: fwd.ar, faR: fwd.fa, arL: back.ar, faL: back.fa } : { arL: fwd.ar, faL: fwd.fa, arR: back.ar, faR: back.fa });

const HIGH = {
  lean: 3, T: 5, stance: 0.38,
  landStance: { th: 8, sn: 6, an: 8, ff: 0.8 }, landRise: { th: 62, sn: -55, an: 25 },
  toStance: { th: -16, sn: -22, an: 50 }, toPeak: { th: 94, sn: -4, an: 35 },
  midA: { th: 40, sn: -80, an: 35 }, midB: { th: 55, sn: -8, an: 30 },
  armF: { ar: 50, fa: 125 }, armB: { ar: -40, fa: 35 },
};
const BUTT = {
  ...HIGH,
  landRise: { th: 14, sn: -100, an: 30 }, toPeak: { th: 10, sn: -138, an: 30 },
  midA: { th: -2, sn: -130, an: 30 }, midB: { th: 28, sn: -20, an: 30 },
  armF: { ar: 45, fa: 115 }, armB: { ar: -35, fa: 40 },
};

function runOnSpot(st, { n = 8, ts = 0.3, d = 0.3, t0 = 0.5, label, peakLabel }) {
  const k = [KW(0, { ...STAND, x: 0 }, { label: 'Départ debout', drive: true })];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const A = i % 2 === 0 ? 'R' : 'L', B = A === 'R' ? 'L' : 'R';
    const tP = t0 + i * ts;
    k.push(KW(tP, { lean: st.lean, T: st.T, ...side(A, st.landStance, st.landRise), x }, { land: true, ...(i === 0 ? { label } : {}) }));
    k.push(KW(tP + st.stance * ts, { lean: st.lean, T: st.T, ...side(A, st.toStance, st.toPeak), ...armsOf(B, st.armF, st.armB), sha: 8, x: x + 0.38 * d }, { fly: 0.62 * d, ...(i === 1 ? { label: peakLabel } : {}) }));
    k.push(KW(tP + (st.stance + (1 - st.stance) / 2) * ts, { lean: st.lean, T: st.T, ...side(A, st.midA, st.midB), x: x + 0.69 * d }));
    x += d;
  }
  const tEnd = t0 + n * ts;
  k.push(KW(tEnd, { lean: st.lean, T: st.T, ...side(n % 2 === 0 ? 'R' : 'L', st.landStance, st.landRise), x }, { land: true }));
  k.push(KW(tEnd + 0.3, { ...STAND, x: x + 0.1 }, { label: 'On s’arrête, debout' }));
  return k;
}

export const DEFS = {
  burpee: () => ({ keys: chain(burpee('std'), burpee('std')), thumb: 1.5 }),
  'burpee-sans-saut': () => ({ keys: chain(burpee('sans'), burpee('sans')), thumb: 1.5 }),
  'burpee-pompe': () => ({ keys: chain(burpee('pompe'), burpee('pompe')), thumb: 1.5 }),
  'mountain-climber': () => ({ keys: climber(), thumb: 2.0 }),
  'jumping-jack': () => ({ keys: jumpingJack(), thumb: 0.55 }),
  'seal-jump': () => ({ keys: sealJump(), thumb: 0.7 }),
  corde,
  'corde-alterne': cordeAlterne,
  'corde-double': cordeDouble,
  'squat-jump': () => ({ keys: squatJump(), thumb: 1.3 }),
  'montees-genoux': () => ({ keys: runOnSpot(HIGH, { label: 'Courir en montant les genoux', peakLabel: 'Cuisse à l’horizontale à chaque pas, buste droit' }), thumb: 1.5 }),
  'talons-fesses': () => ({ keys: runOnSpot(BUTT, { label: 'Courir en ramenant les talons', peakLabel: 'Le talon vient toucher la fesse' }), thumb: 1.5 }),
};
