// Animations de l'axe cardio (voir CLAUDE.md : « Écrire une animation »).
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';

// ------------------------------------------------------------------ positions de base (angles vus de profil)
const ARMS_DOWN = { ar: 6, fa: 12, sha: 6 };
const STAND = { ...ST, ...ARMS_DOWN, x: 0 };
const AIR = { lean: 0, T: 0, th: 0, sn: 0, an: 55, ff: 0, hpa: 0 };               // corps tendu en l'air
const SOFT = { lean: 2, T: 4, th: 10, sn: -10, an: -4, ff: 0 };                   // jambes presque tendues à la réception
const DEEP = { lean: 22, T: 30, th: 78, sn: -30, an: 0, ff: 1 };                    // flexion de genoux (amorti)

// ------------------------------------------------------------------ burpees
// Les mains restent posées (plant: HANDS) de l'accroupi à l'accroupi : plus de glissade. Poses calculées pour que, mains au sol,
// les épaules soient à la verticale des poignets et les orteils au sol (voir tests/slide.mjs : appuis immobiles).
const HANDS_DOWN = { ar: 0, fa: 0, sha: 3, wr: 85, hf: 1, nk: -15, hpa: 2 };
const SQH = { ...HANDS_DOWN, lean: 54, T: 62, th: 100, sn: -45, an: -39, ff: 0, x: 0 };               // accroupi, mains au sol devant les pieds
const KICK00 = { ...HANDS_DOWN, lean: 72, T: 78, th: 90, sn: -60, an: 40, ff: 0, x: -0.051 };             // bassin qui monte, cuisses horizontales, talons qui décollent
const KICK0 = { ...HANDS_DOWN, lean: 78, T: 84, th: 55, sn: -90, an: 40, ff: 0, x: -0.062 };               // bassin haut, genoux repliés, pieds décollés
const KICKM = { ...HANDS_DOWN, lean: 84, T: 90, th: 5, sn: -105, an: 40, ff: 0, x: -0.069 };               // bassin au plus haut pendant le passage des cuisses
const KICK1 = { ...HANDS_DOWN, lean: 62, T: 66, th: -60, sn: -100, an: 40, ff: 0, x: -0.02 };            // jambes lancées en arrière, pieds en l'air
const PLANK = { ...HANDS_DOWN, lean: 72, T: 72, th: -72, sn: -72, an: 32, ff: 0, x: -0.042 };              // planche bras tendus, corps aligné
const LYING = { ...HANDS_DOWN, lean: 90, T: 90, th: -90, sn: -90, an: 90, ff: 0, ar: -130, fa: 20, sha: 10 };   // allongé, poitrine et cuisses au sol
const PUMP = { ...HANDS_DOWN, lean: 88, T: 88, th: -88, sn: -88, an: 60, ff: 0, ar: -115, fa: 10, sha: 10 };    // bas de pompe, corps aligné

// jambes seules (burpee sans saut : un pied après l'autre)
const leg = (S, o) => ({ ['th' + S]: o.th, ['sn' + S]: o.sn, ['an' + S]: o.an });
const LEG_P = { th: -72, sn: -72, an: 32 };                       // jambe en planche
const LEG_KM = { th: 5, sn: -105, an: 40 }, LEG_KU = { th: 50, sn: -98, an: 40 };                       // jambe repliée qui passe sous le bassin
const LEG_L1 = { th: 60, sn: -60, an: -52 }, LEG_L2 = { th: 80, sn: -60, an: -52 };   // jambe restée au sol, bassin haut puis moyen
const LEG_R1 = { th: -60, sn: -62, an: 35 };                      // jambe arrière posée, bassin haut
const TR_HI = { ...HANDS_DOWN, lean: 80, T: 92, ff: 0, x: -0.069 };
const TR_MID = { ...HANDS_DOWN, lean: 68, T: 68, ff: 0, x: -0.031 };

/** Saut de fin de burpee : bras au-dessus de la tête, réception souple (genoux fléchis, orteils d'abord). */
function burpeeJump(t0) {
  const H = { ar: 178, fa: 178, sha: 10 };
  const TOFF = { lean: 2, T: 3, th: 12, sn: -8, an: 34, ff: 0 };
  return [
    KW(0, { ...BASE, ...TOFF, ...H }, { label: 'Sauter en tendant le corps, bras au-dessus de la tête', fly: 0 }),
    KW(0.12, { ...BASE, ...AIR, th: 6, sn: -4, an: 55, ...H }),
    KW(0.22, { ...BASE, ...AIR, th: 5, sn: -3, an: 58, ...H }),
    KW(0.34, { ...BASE, ...AIR, th: 10, sn: -6, an: 40, ar: 150, fa: 150, sha: 12 }),
    KW(0.42, { ...BASE, ...TOFF, th: 16, sn: -10, an: 30, ar: 110, fa: 110 }, { land: true, label: 'Réception souple sur l’avant des pieds' }),
    KW(0.68, { ...BASE, lean: 18, T: 24, th: 52, sn: -22, an: -10, ff: 0, ar: 70, fa: 70, sha: 8 }),
    KW(0.98, { ...BASE, ...ARMS0, ...lowerLegs() }),
  ];
}

function burpee(variant) {
  const sans = variant === 'sans', pompe = variant === 'pompe';
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout', slide: true }),
    KW(0.26, { ...BASE, lean: 28, T: 36, th: 66, sn: -34, an: -28, ff: 0, ar: 30, fa: 30, sha: 6, nk: -8 }, { label: 'S’accroupir, poser les mains au sol' }),
    KW(0.5, SQH, { plant: HANDS, drive: true }),
  ];
  let t = 0.5;
  if (sans) {
    // un pied après l'autre : le bassin monte, un pied recule et se pose, puis l'autre ; l'autre pied reste posé au sol
    k.push(KW(t += 0.14, { ...TR_HI, ...leg('R', LEG_L1), ...leg('L', LEG_L1) }, { plant: HANDS, drive: true }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_KU), ...leg('L', LEG_L1) }, { label: 'Reculer un pied' }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_KM), ...leg('L', LEG_L1) }));
    k.push(KW(t += 0.2, { ...TR_MID, ...leg('R', LEG_P), ...leg('L', LEG_L2) }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KU) }, { label: 'Reculer l’autre pied' }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KM) }));
    k.push(KW(t += 0.2, PLANK, { label: 'Planche, bras tendus', drive: false }));
  } else {
    k.push(KW(t += 0.045, KICK00, { label: 'Lancer les pieds en arrière' }));
    k.push(KW(t += 0.06, KICK0));
    k.push(KW(t += 0.06, KICKM));
    k.push(KW(t += 0.07, KICK1));
    k.push(KW(t += 0.1, PLANK, { label: 'Planche, bras tendus', drive: false }));
  }
  k.push(KW(t += 0.1, PLANK));
  if (pompe) {
    k.push(KW(t += 0.36, PUMP, { label: 'Pompe : poitrine près du sol, corps aligné, ventre décollé' }));
    k.push(KW(t += 0.08, PUMP));
    k.push(KW(t += 0.36, PLANK, { label: 'Pousser sur les bras, revenir en planche' }));
  } else {
    k.push(KW(t += 0.38, LYING, { label: 'Descendre jusqu’à s’allonger : poitrine et cuisses au sol' }));
    k.push(KW(t += 0.16, LYING));
    k.push(KW(t += 0.38, PLANK, { label: 'Pousser sur les bras, revenir en planche' }));
  }
  k.push(KW(t += 0.1, PLANK));
  if (sans) {
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KM) }, { label: 'Ramener un pied sous les mains', drive: true }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KU) }));
    k.push(KW(t += 0.2, { ...TR_MID, ...leg('R', LEG_P), ...leg('L', LEG_L2) }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_KM), ...leg('L', LEG_L1) }, { label: 'Ramener l’autre pied' }));
    k.push(KW(t += 0.1, { ...TR_HI, ...leg('R', LEG_KU), ...leg('L', LEG_L1) }));
    k.push(KW(t += 0.16, { ...TR_HI, ...leg('R', LEG_L1), ...leg('L', LEG_L1) }));
    k.push(KW(t += 0.2, SQH, { plant: HANDS }));
    k.push(KW(t += 0.08, SQH, { plant: [], drive: false }));
    k.push(KW(t += 0.34, { ...BASE, lean: 26, T: 34, th: 62, sn: -26, an: -14, ff: 0, ar: 50, fa: 50, sha: 8, nk: -6 }, { label: 'Se relever' }));
    k.push(KW(t += 0.36, { ...ST_UP, ...lowerLegs(), an: 0, ff: 1 }, { label: 'Finir debout, bras en haut' }));
    k.push(KW(t += 0.3, { ...ST_UP, ...lowerLegs(), an: 0, ff: 1 }));
    k.push(KW(t += 0.34, { ...BASE, ...ARMS0, ...lowerLegs() }));
    return k;
  }
  k.push(KW(t += 0.08, KICK1, { label: 'Ramener les pieds sous les mains', drive: true }));
  k.push(KW(t += 0.07, KICKM));
  k.push(KW(t += 0.06, KICK0));
  k.push(KW(t += 0.06, KICK00));
  k.push(KW(t += 0.08, SQH));
  k.push(KW(t += 0.08, SQH, { plant: [], drive: false }));
  k.push(KW(t += 0.26, { ...BASE, lean: 18, T: 24, th: 52, sn: -22, an: -10, ff: 0, ar: 60, fa: 60, sha: 8, nk: -6 }, { label: 'Se relever' }));
  return chain(k, burpeeJump());
}

// ------------------------------------------------------------------ mountain climber
// Mains posées (plant), bassin un peu haut pour que les genoux passent sans toucher le sol. À chaque pas les deux pieds
// se croisent en l'air (genoux repliés) : le pied qui revient se pose exactement à la place de planche, aucun appui ne glisse.
function climber() {
  const LEG_F = { th: 55, sn: -95, an: 40 };          // genou sous la poitrine
  const LEG_X = { th: -12, sn: -108, an: 40 };        // passage : genoux repliés, pieds en l'air
  const pose = (A, B) => ({ ...TR_HI, ...leg(A[0], A[1]), ...leg(B[0], B[1]) });
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout', slide: true }),
    KW(0.26, { ...BASE, lean: 28, T: 36, th: 66, sn: -34, an: -28, ff: 0, ar: 30, fa: 30, sha: 6, nk: -8 }, { label: 'S’accroupir, poser les mains au sol' }),
    KW(0.5, SQH, { plant: HANDS, drive: true }),
    KW(0.66, { ...TR_HI, ...leg('R', LEG_L1), ...leg('L', LEG_L1) }),
    KW(0.82, { ...TR_HI, ...leg('R', LEG_KU), ...leg('L', LEG_L1) }),
    KW(0.96, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KU) }, { label: 'Planche : mains sous les épaules, dos plat' }),
    KW(1.2, pose(['R', LEG_R1], ['L', LEG_F]), { drive: false }),
  ];
  let t = 1.2;
  const ts = 0.27;
  for (let i = 0; i < 8; i++) {
    const A = i % 2 === 0 ? 'L' : 'R', B = A === 'L' ? 'R' : 'L';   // A repart derrière, B vient devant
    k.push(KW(t + ts / 2, pose([A, LEG_X], [B, LEG_X])));
    k.push(KW(t + ts, pose([A, LEG_R1], [B, LEG_F]), i === 0 ? { label: 'Le genou passe sous la poitrine, on alterne' } : {}));
    t += ts;
  }
  k.push(KW(t += 0.2, { ...TR_HI, ...leg('R', LEG_R1), ...leg('L', LEG_KU) }, { label: 'Retour en planche' }));
  k.push(KW(t += 0.2, { ...TR_HI, ...leg('R', LEG_KM), ...leg('L', LEG_L1) }, { drive: true }));
  k.push(KW(t += 0.2, { ...TR_HI, ...leg('R', LEG_L1), ...leg('L', LEG_L1) }, { label: 'Ramener les pieds sous les mains' }));
  k.push(KW(t += 0.2, SQH, { plant: HANDS }));
  k.push(KW(t += 0.08, SQH, { plant: [], drive: false }));
  k.push(KW(t += 0.3, { ...BASE, lean: 18, T: 24, th: 52, sn: -22, an: -10, ff: 0, ar: 60, fa: 60, sha: 8, nk: -6 }, { label: 'Se relever' }));
  k.push(KW(t += 0.34, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Debout' }));
  return k;
}

// ------------------------------------------------------------------ sauts sur place (jumping jack, seal jump, corde, squat jump)
// Les bras sont toujours donnés explicitement (ar / fa / sha, ou bien sh / el « bruts » : ar reste indéfini).
const BASE = { ...ST, ar: undefined, fa: undefined, sha: undefined };
const ARMS0 = { ar: 6, fa: 12, sha: 6 };
// jambes presque tendues (genoux à 6° : des jambes parfaitement tendues font « sauter » le genou au moment où l'appui se verrouille)
const lowerLegs = (o = {}) => ({ lean: 0, T: 0, th: 3, sn: -3, hpa: 0, an: 0, ff: 1, ...o });
const hpaOf = p => p.legs.hpa ?? 0;

/**
 * Un saut sur place de la pose « from » à la pose « to » (chacune { legs, arms }).
 * t0 = impulsion, f = durée du vol, dip = durée de l'amorti avant le saut suivant.
 */
// Le roulé des pieds à l'impulsion fait avancer le bassin d'environ 8 cm : on le ramène en vol, les pieds retombent où ils sont partis.
const HOP_BACK = -0.06;
/** Écart des jambes corrigé de la flexion des genoux : sans cela les pieds se rapprochent quand on fléchit et glissent au sol. */
function hpaFix(h, th, sn) {
  if (!h) return 0;
  const kn = (th - sn) * Math.PI / 180;
  return Math.asin(Math.min(1, Math.sin(h * Math.PI / 180) * 0.81 / (0.41 + 0.4 * Math.cos(kn)))) * 180 / Math.PI;
}
const fixHpa = o => ({ ...o, hpa: hpaFix(o.hpa, o.th ?? 0, o.sn ?? 0) });

function hopTo(t0, f, from, to, { label, landLabel, dip = 0.14, last = false } = {}) {
  const load = { lean: 8, T: 14, th: 30, sn: -22, an: -16, ff: 0 };
  const k = [
    KW(t0, fixHpa({ ...BASE, ...AIR, th: 12, sn: -8, an: 42, hpa: hpaOf(from), ...from.arms }), { label, fly: HOP_BACK }),
    KW(t0 + f * 0.22, fixHpa({ ...BASE, ...AIR, th: 7, sn: -5, an: 52, hpa: hpaOf(from), ...from.arms })),
    KW(t0 + f * 0.5, { ...BASE, ...AIR, hpa: hpaOf(to), ...to.arms }),
    KW(t0 + f * 0.8, fixHpa({ ...BASE, ...AIR, th: 6, sn: -6, an: 8, hpa: hpaOf(to), ...to.arms })),
    KW(t0 + f, fixHpa({ ...BASE, ...SOFT, hpa: hpaOf(to), ...to.arms }), { land: true, label: landLabel }),
  ];
  if (!last) k.push(KW(t0 + f + dip, fixHpa({ ...BASE, ...load, hpa: hpaOf(to), ...to.arms })));
  return k;
}

function jumpingJack() {
  const CLOSED = { legs: lowerLegs(), arms: ARMS0 };
  const OPEN = { legs: lowerLegs({ hpa: 16 }), arms: { sh: [0, 165, 0], el: 6, wr: 0 } };
  const k = [KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds joints, bras le long du corps', slide: true })];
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
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds joints', slide: true }),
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

/** Saut pieds joints : t0 = impulsion, f = durée du vol. On reste sur l'avant des pieds (orteils posés, talons décollés), genoux jamais tendus. */
function ropeJump(t0, f, label) {
  const A = ROPE_ARMS();
  return [
    KW(t0, { ...BASE, lean: 2, T: 3, th: 12, sn: -8, an: 36, ff: 0, ...A }, { fly: 0, ...(label ? { label } : {}) }),
    KW(t0 + f * 0.25, { ...BASE, ...AIR, th: 7, sn: -5, an: 42, ...A }),
    KW(t0 + f * 0.5, { ...BASE, ...AIR, th: 6, sn: -4, an: 46, ...ROPE_ARMS(6) }),
    KW(t0 + f * 0.8, { ...BASE, ...AIR, th: 9, sn: -6, an: 40, ...A }),
    KW(t0 + f, { ...BASE, lean: 2, T: 3, th: 12, sn: -8, an: 36, ff: 0, ...A }, { land: true }),
    KW(t0 + f + 0.1, { ...BASE, lean: 4, T: 6, th: 18, sn: -12, an: 30, ff: 0, ...ROPE_ARMS(-4) }),
  ];
}

function corde() {
  const f = 0.24, P = 0.55, t0 = 0.95; // 4 sauts d'environ 7 cm (g f² / 8)
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout', slide: true }),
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
  const f = 0.16, g = 0.16, P = f + g, t0 = 1.2, n = 6;
  const A = ROPE_ARMS();
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout', slide: true }),
    KW(0.5, { ...BASE, ...lowerLegs(), ...ROPE_ARMS() }, { label: 'Corde derrière les talons' }),
  ];
  const rope = [];
  // x = jambe d'appui (posée sur l'avant du pied), y = jambe libre (genou fléchi derrière) ; R = l'appui est la jambe droite
  const L = (R, x, y) => (R ? { thR: x.th, snR: x.sn, anR: x.an, thL: y.th, snL: y.sn, anL: y.an } : { thL: x.th, snL: x.sn, anL: x.an, thR: y.th, snR: y.sn, anR: y.an });
  k.push(KW(t0 - 0.38, { lean: 3, T: 4, ...L(true, { th: 12, sn: -8, an: 34 }, { th: 32, sn: -32, an: 20 }), fR: 0, fL: 0, ...A }));
  k.push(KW(t0 - 0.2, { lean: 3, T: 4, ...L(true, { th: 12, sn: -8, an: 34 }, { th: 14, sn: -40, an: 28 }), fR: 0, fL: 0, ...A }));
  for (let i = 0; i < n; i++) {
    const R = i % 2 === 0, t = t0 + i * P;
    const lab = i === 0 ? { label: 'Un pied après l’autre, comme en courant sur place : un tour de corde par appui' } : {};
    k.push(KW(t, { lean: 3, T: 4, ...L(R, { th: 12, sn: -8, an: 34 }, { th: 8, sn: -50, an: 30 }), fR: 0, fL: 0, ...A }, { land: i > 0, ...lab }));
    k.push(KW(t + 0.08, { lean: 3, T: 5, ...L(R, { th: 16, sn: -10, an: 30 }, { th: 8, sn: -56, an: 30 }), fR: 0, fL: 0, ...ROPE_ARMS(-3) }));
    k.push(KW(t + g, { lean: 3, T: 4, ...L(R, { th: 9, sn: -6, an: 38 }, { th: 8, sn: -46, an: 32 }), fR: 0, fL: 0, ...A }, { fly: 0 }));
    k.push(KW(t + g + f * 0.3, { lean: 3, T: 4, ...L(R, { th: 8, sn: -12, an: 44 }, { th: 8, sn: -42, an: 32 }), fR: 0, fL: 0, ...A }));
    k.push(KW(t + g + f * 0.55, { lean: 3, T: 4, ...L(R, { th: 6, sn: -30, an: 40 }, { th: 14, sn: -22, an: 36 }), fR: 0, fL: 0, ...ROPE_ARMS(5) }));
    rope.push([t + g + f / 2, 360 * (i + 1)]);
  }
  const tl = t0 + n * P;
  k.push(KW(tl, { lean: 3, T: 4, ...L(true, { th: 12, sn: -8, an: 34 }, { th: 12, sn: -8, an: 34 }), fR: 0, fL: 0, ...A }, { land: true }));
  k.push(KW(tl + 0.14, { lean: 3, T: 5, ...L(true, { th: 16, sn: -10, an: 30 }, { th: 16, sn: -10, an: 30 }), fR: 0, fL: 0, ...A }));
  k.push(KW(tl + 0.5, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Retour debout' }));
  rope.unshift([0, ROPE_REST], [t0 + g + f / 2 - (360 - ROPE_REST) / 1000, ROPE_REST]);
  rope.push([tl + 0.2, 360 * n + ROPE_REST]);
  return { keys: k, rope, thumb: t0 + 0.1 };
}

function cordeDouble() {
  const f = 0.36, P = 0.95, t0 = 1.2; // 2 sauts d'environ 16 cm, 720° de corde par saut
  const A = ROPE_ARMS();
  const k = [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout', slide: true }),
    KW(0.5, { ...BASE, ...lowerLegs(), ...ROPE_ARMS() }, { label: 'Corde derrière les talons' }),
  ];
  const rope = [[0, ROPE_REST], [t0 + f * 0.3 - 0.4, ROPE_REST]];
  for (let i = 0; i < 2; i++) {
    const t = t0 + i * P;
    k.push(KW(t - 0.25, { ...BASE, lean: 8, T: 12, th: 26, sn: -18, an: 20, ff: 0, ...ROPE_ARMS(-4) }, i === 0 ? { label: 'Fléchir un peu' } : {}));
    k.push(KW(t, { ...BASE, lean: 2, T: 3, th: 14, sn: -8, an: 34, ff: 0, ...A }, { fly: 0, ...(i === 0 ? { label: 'Saut plus haut : la corde passe deux fois sous les pieds' } : {}) }));
    k.push(KW(t + f * 0.25, { ...BASE, ...AIR, th: 6, sn: -4, an: 48, ...A }));
    k.push(KW(t + f * 0.5, { ...BASE, ...AIR, th: 5, sn: -3, an: 56, ...ROPE_ARMS(8) }));
    k.push(KW(t + f * 0.8, { ...BASE, ...AIR, th: 10, sn: -6, an: 44, ...A }));
    k.push(KW(t + f, { ...BASE, lean: 2, T: 3, th: 14, sn: -8, an: 34, ff: 0, ...A }, { land: true }));
    k.push(KW(t + f + 0.14, { ...BASE, lean: 8, T: 12, th: 26, sn: -18, an: 20, ff: 0, ...ROPE_ARMS(-4) }));
    // deux passages sous les pieds pendant le vol (multiples de 360)
    rope.push([t + f * 0.3, 720 * i + 360], [t + f * 0.72, 720 * i + 720]);
  }
  const tl = t0 + P + f;
  k.push(KW(tl + 0.75, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Retour debout' }));
  rope.push([tl + 0.25, 1440 + ROPE_REST]);
  return { keys: k, rope, thumb: t0 + 0.15 };
}

// ------------------------------------------------------------------ squat jump
function squatJump() {
  // pieds sur l'avant (talons à peine décollés) : orteils posés et verrouillés, pas de glissade au sol
  const DOWN = { lean: 30, T: 42, th: 90, sn: -34, hpa: 5, an: -26, ff: 0, nk: -8, ar: -48, fa: -48, sha: 8, wr: 0 };
  const PUSH = { lean: 14, T: 22, th: 52, sn: -20, hpa: 4, an: -4, ff: 0, nk: -4, ar: 40, fa: 40, sha: 8, wr: 0 };
  const UPA = { ar: 178, fa: 178, sha: 10 };
  const TOFF = { lean: 2, T: 3, th: 14, sn: -8, hpa: 3, an: 34, ff: 0 };
  const jump = (t, label) => [
    KW(t - 0.12, { ...BASE, ...PUSH }),
    KW(t, { ...BASE, ...TOFF, ...UPA }, { label, fly: 0 }),
    KW(t + 0.12, { ...BASE, ...AIR, th: 6, sn: -4, an: 52, hpa: 3, ...UPA }),
    KW(t + 0.23, { ...BASE, ...AIR, th: 5, sn: -3, an: 58, hpa: 0, ...UPA }),
    KW(t + 0.37, { ...BASE, ...AIR, th: 10, sn: -6, an: 40, hpa: 3, ar: 150, fa: 150, sha: 12 }),
    KW(t + 0.46, { ...BASE, ...TOFF, th: 16, sn: -10, an: 30, hpa: 4, ar: 100, fa: 100, sha: 10 }, { land: true, label: 'Réception souple : on redescend en squat' }),
    KW(t + 0.76, { ...BASE, ...DOWN }),
  ];
  return [
    KW(0, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Départ debout, pieds largeur d’épaules', slide: true }),
    KW(0.6, { ...BASE, ...DOWN }, { label: 'Descendre : cuisses parallèles au sol, bras en arrière, genoux dans l’axe des pieds' }),
    KW(0.8, { ...BASE, ...DOWN }),
    ...jump(1.1, 'Pousser fort et sauter en hauteur, bras vers le haut'),
    KW(2.2, { ...BASE, ...DOWN }),
    ...jump(2.4, 'Pousser fort et sauter en hauteur, bras vers le haut'),
    KW(3.7, { ...BASE, lean: 14, T: 20, th: 45, sn: -22, hpa: 3, an: -10, ff: 0, ar: 40, fa: 40, sha: 8 }),
    KW(4.1, { ...BASE, ...ARMS0, ...lowerLegs() }, { label: 'Se relever' }),
  ];
}

// ------------------------------------------------------------------ courses avançantes : montées de genoux, talons-fesses
// Pas de « drive » : le pied d'appui reste posé (sur l'avant du pied, il ne glisse pas) et c'est le bassin qui avance par-dessus ;
// à la poussée une courte suspension (fly) puis réception sur l'autre jambe.
const side = (A, a, b) => (A === 'R'
  ? { thR: a.th, snR: a.sn, anR: a.an, fR: a.ff ?? 0, thL: b.th, snL: b.sn, anL: b.an, fL: b.ff ?? 0 }
  : { thL: a.th, snL: a.sn, anL: a.an, fL: a.ff ?? 0, thR: b.th, snR: b.sn, anR: b.an, fR: b.ff ?? 0 });
const armsOf = (A, fwd, back) => (A === 'R' ? { arR: fwd.ar, faR: fwd.fa, arL: back.ar, faL: back.fa } : { arL: fwd.ar, faL: fwd.fa, arR: back.ar, faR: back.fa });

/** Jambe d'appui : orteils les plus bas (talon un peu relevé), constant → le pied pivote sur l'avant sans glisser. */
const stanceLeg = (th, sn, lift = 12) => ({ th, sn, an: sn + lift, ff: 0 });
const swingLeg = (th, sn, an = 30) => ({ th, sn, an, ff: 0 });

const HIGH = {
  lean: 4, T: 4, v: 0.9, ts: 0.3,
  land: { A: [5, 0], B: [14, -80] }, mid: { A: [0, -6], B: [44, -86] },
  off: { A: [-2, -14], B: [92, -2] }, air: { A: [26, -50], B: [50, 0] },
  armF: { ar: 50, fa: 120 }, armB: { ar: -40, fa: 35 },
};
const BUTT = {
  lean: 4, T: 4, v: 0.9, ts: 0.3,
  land: { A: [5, 0], B: [14, -90] }, mid: { A: [0, -6], B: [8, -135] },
  off: { A: [-2, -14], B: [14, -150] }, air: { A: [22, -78], B: [26, -40] },
  armF: { ar: 45, fa: 110 }, armB: { ar: -35, fa: 40 },
};

/** n pas alternés à partir de t0 (jambe d'appui A, jambe libre B). ex(i) = canaux en plus (cap, etc.). Renvoie le temps de la dernière réception. */
function stepsKeys(k, t0, n, st, ex = () => ({}), labels = {}) {
  const ts = st.ts, D = st.v * 0.4 * ts;
  const base = { lean: st.lean, T: st.T };
  for (let i = 0; i < n; i++) {
    const A = i % 2 === 0 ? 'R' : 'L', B = A === 'R' ? 'L' : 'R';
    const t = t0 + i * ts, e = ex(i);
    const arm = { ...armsOf(B, st.armF, st.armB), sha: 8 };
    const arm2 = { ...armsOf(A, st.armF, st.armB), sha: 8 };
    k.push(KW(t, { ...base, ...e, ...side(A, stanceLeg(...st.land.A), swingLeg(...st.land.B)), ...arm2 }, { land: true, ...(i === 0 && labels.first ? { label: labels.first } : {}) }));
    k.push(KW(t + 0.34 * ts, { ...base, ...e, ...side(A, stanceLeg(...st.mid.A), swingLeg(...st.mid.B)), ...arm }));
    k.push(KW(t + 0.6 * ts, { ...base, ...e, ...side(A, stanceLeg(...st.off.A, 55), swingLeg(...st.off.B)), ...arm }, { fly: D * Math.cos((e.yaw ?? 0) * Math.PI / 180), ...(i === 1 && labels.second ? { label: labels.second } : {}) }));
    k.push(KW(t + 0.74 * ts, { ...base, ...e, ...side(A, swingLeg(...st.air.A, 50), swingLeg(...st.air.B, 25)), ...arm }));
  }
  return t0 + n * ts;
}

function runSteps(st, { n = 8, t0 = 1.0, label, peakLabel }) {
  const base = { lean: st.lean, T: st.T };
  const k = [
    KW(0, { ...STAND, x: 0 }, { label: 'Départ debout', slide: true }),
    KW(t0 - 0.62, { ...base, ...side('R', stanceLeg(...st.land.A), swingLeg(34, -34, 20)), ...armsOf('L', st.armF, st.armB), sha: 8 }),
    KW(t0 - 0.4, { ...base, ...side('R', stanceLeg(...st.land.A), swingLeg(...st.land.B)), ...armsOf('L', st.armF, st.armB), sha: 8 }),
  ];
  const tl = stepsKeys(k, t0, n, st, () => ({}), { first: label, second: peakLabel });
  k.push(KW(tl, { ...base, ...side(n % 2 === 0 ? 'R' : 'L', stanceLeg(...st.land.A), swingLeg(...st.land.B)) }, { land: true }));
  k.push(KW(tl + 0.3, { ...STAND }, { label: 'On s’arrête, debout', slide: false }));
  return k;
}

// ------------------------------------------------------------------ pas chassés (déplacement de côté)
function pasChasses() {
  const Y = 90; // corps tourné de 90° (vers la gauche) : le côté droit mène vers +x
  const ARMS = { ar: 28, fa: 88, sha: 10 };
  // jambes fléchies, sur l'avant des pieds (orteils posés, talons un peu décollés : pas de roulé, donc pas de dérive) ;
  // la jambe droite (de tête) est plus écartée que la gauche. hpaFix garde l'écart des pieds quand on fléchit.
  const G = (o = {}) => {
    const th = o.th ?? 24, sn = o.sn ?? -20;
    return { ...BASE, yaw: Y, lean: 6, T: 10, th, sn, an: 28, ff: 0, hpaR: hpaFix(o.hR ?? 15, th, sn), hpaL: hpaFix(o.hL ?? 6, th, sn), ...ARMS, ...o, hR: undefined, hL: undefined };
  };
  const k = [
    KW(0, G({ th: 8, sn: -6, an: 8, lean: 0, T: 0, ar: 6, fa: 12, sha: 6 }), { label: 'Départ de côté : corps tourné de 90°, déplacement vers la droite', slide: true }),
    KW(0.5, G(), { label: 'Position basse, genoux fléchis, bras devant' }),
  ];
  let t = 0.5;
  for (let i = 0; i < 4; i++) {
    k.push(KW(t + 0.2, G({ th: 12, sn: -8, an: 34, lean: 3, T: 7 }), { fly: 0.4, ...(i === 0 ? { label: 'Pousser avec la jambe arrière, le pied de devant part le premier' } : {}) }));
    k.push(KW(t + 0.29, G({ th: 5, sn: -3, an: 46, hR: 5, hL: 3, lean: 3, T: 7 }), i === 0 ? { label: 'Petite suspension : les pieds se rapprochent sans se croiser' } : {}));
    k.push(KW(t + 0.4, G({ th: 10, sn: -6, an: 38, lean: 3, T: 7 })));
    k.push(KW(t + 0.46, G({ th: 14, sn: -10, an: 30, lean: 4, T: 8 }), { land: true, ...(i === 0 ? { label: 'Réception : le pied de devant retombe d’abord' } : {}) }));
    t += 0.62;
    k.push(KW(t, G()));
  }
  k.push(KW(t + 0.5, G({ th: 8, sn: -6, an: 8, lean: 0, T: 0, ar: 6, fa: 12, sha: 6 }), { label: 'Debout' }));
  return k;
}

// ------------------------------------------------------------------ course de longueur moyenne (navette, slalom)
// Même principe que les montées de genoux : appui posé qui ne glisse pas, le bassin avance par-dessus, courte suspension.
const JOG = {
  lean: 8, T: 12, v: 2.2, ts: 0.28,
  land: { A: [6, 0], B: [14, -78] }, mid: { A: [0, -6], B: [30, -86] },
  off: { A: [-3, -14], B: [38, -58] }, air: { A: [24, -50], B: [28, -6] },
  armF: { ar: 55, fa: 115 }, armB: { ar: -50, fa: 30 },
};
const jogPose = (A, yaw = 0, o = {}) => ({ lean: JOG.lean, T: JOG.T, yaw, ...side(A, stanceLeg(...JOG.land.A), swingLeg(...JOG.land.B)), ...armsOf(A === 'R' ? 'L' : 'R', JOG.armF, JOG.armB), sha: 8, ...o });

function navette() {
  const L = 4.0;
  const k = [
    KW(0, { ...STAND, yaw: 0 }, { label: 'Départ derrière la ligne', slide: true }),
    KW(0.3, jogPose('R', 0, { thL: 34, snL: -34, anL: 20, fL: 0 })),
    KW(0.55, jogPose('R')),
  ];
  const t1 = stepsKeys(k, 0.8, 6, JOG, () => ({ yaw: 0 }), { first: 'Courir vers la ligne d’en face' });
  // freinage : pas courts, bassin abaissé
  k.push(KW(t1, { lean: 20, T: 28, ...side('R', stanceLeg(40, -10), swingLeg(-30, -70)), arR: 20, faR: 40, arL: 10, faL: 50, yaw: 0 }, { land: true, label: 'Freiner : abaisser le bassin, pas courts' }));
  k.push(KW(t1 + 0.3, { lean: 55, T: 75, ...side('L', stanceLeg(92, -30), swingLeg(-8, -75)), arR: 4, faR: 6, arL: 40, faL: 70, yaw: 0 }, { label: 'Toucher la ligne avec la main' }));
  k.push(KW(t1 + 0.7, { lean: 55, T: 75, ...side('L', stanceLeg(92, -30), swingLeg(-8, -75)), arR: 4, faR: 6, arL: 40, faL: 70, yaw: 0 }));
  k.push(KW(t1 + 1.0, { lean: 25, T: 32, ...side('L', stanceLeg(62, -30), swingLeg(-20, -70)), arR: 30, faR: 70, arL: 30, faL: 70, yaw: 100 }, { label: 'Demi-tour en poussant sur la jambe d’appui' }));
  k.push(KW(t1 + 1.25, jogPose('R', 180)));
  const t2 = stepsKeys(k, t1 + 1.5, 8, JOG, () => ({ yaw: 180 }), { first: 'Revenir en courant vers la ligne de départ' });
  k.push(KW(t2, { lean: 18, T: 24, ...side('R', stanceLeg(40, -10), swingLeg(-30, -70)), arR: 20, faR: 50, arL: 10, faL: 50, yaw: 180 }, { land: true, label: 'Ralentir', slide: false }));
  k.push(KW(t2 + 0.4, { ...STAND, yaw: 180 }, { label: 'Debout sur la ligne de départ' }));
  k.push(KW(t2 + 0.8, { ...STAND, yaw: 0 }, { label: 'Se retourner face à la ligne d’en face' }));
  return {
    keys: k,
    props: [
      { k: 'mark', x0: -0.03, x1: 0.03, z0: -1.2, z1: 1.2, h: 0.004, color: '#f8fafc' },
      { k: 'mark', x0: L - 0.03, x1: L + 0.03, z0: -1.2, z1: 1.2, h: 0.004, color: '#f8fafc' },
    ],
    thumb: 2.0,
  };
}

// ------------------------------------------------------------------ slalom : 4 plots espacés de 1,5 m, trajectoire qui serpente
const SLALOM_STRIDE = 0.41;
function slalom() {
  const A = 0.4, S = 1.5, n = 16;
  const cones = [1, 2, 3, 4].map(i => i * S);
  // z(x) : on passe d'un côté du plot, puis de l'autre (nul avant 0,75 m et après le dernier plot + 0,75 m)
  const zf = x => (x < 0.75 || x > 4 * S + 0.75 ? 0 : 1.6 * A * Math.cos(Math.PI * (x - S) / S));
  const heading = x => { const e = 0.02, dz = (zf(x + e) - zf(x - e)) / (2 * e); return -Math.atan(dz) * 180 / Math.PI; };
  const stride = SLALOM_STRIDE;
  const k = [
    KW(0, { ...STAND, yaw: 0 }, { label: 'Départ debout', slide: true }),
    KW(0.3, jogPose('R', 0, { thL: 34, snL: -34, anL: 20, fL: 0 })),
    KW(0.55, jogPose('R')),
  ];
  const tl = stepsKeys(k, 0.8, n, JOG, i => ({ yaw: heading(stride * i) }), { first: 'Courir en zigzag : un plot à gauche, le suivant à droite' });
  k.push(KW(tl, { lean: 14, T: 18, ...side(n % 2 === 0 ? 'R' : 'L', stanceLeg(40, -8), swingLeg(-30, -70)), arR: 25, faR: 60, arL: 15, faL: 60, yaw: 0 }, { land: true, label: 'Ralentir', slide: false }));
  k.push(KW(tl + 0.4, { ...STAND, yaw: 0 }, { label: 'Debout' }));
  return {
    keys: k,
    props: cones.map((cx, i) => { const cz = i % 2 === 0 ? -0.14 : 0.14; return { k: 'box', x0: cx - 0.05, x1: cx + 0.05, z0: cz - 0.05, z1: cz + 0.05, h: 0.2, color: '#f97316', deco: true }; }),
    thumb: 2.0,
  };
}

// ------------------------------------------------------------------ step-up sauté : sauts alternés sur un banc, jamais deux pieds sur le banc
const SAU_BANC = { k: 'box', x0: 0.75, x1: 1.4, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309' };
// angles (cuisse, tibia) pour poser une cheville à (dx, dy) de la hanche, genou vers l'avant
const sauLeg = (dx, dy) => {
  const a = 0.41, b = 0.4;
  let D = Math.hypot(dx, dy);
  if (D > a + b - 0.005) { const k = (a + b - 0.005) / D; dx *= k; dy *= k; D = a + b - 0.005; }
  const phi = Math.atan2(dx, -dy);
  const al = Math.acos(Math.max(-1, Math.min(1, (a * a + D * D - b * b) / (2 * a * D))));
  const be = Math.acos(Math.max(-1, Math.min(1, (b * b + D * D - a * a) / (2 * b * D))));
  return { th: (phi + al) * 180 / Math.PI, sn: (phi - be) * 180 / Math.PI };
};
const sauOther = s => (s === 'R' ? 'L' : 'R');
// Pose : bassin en (x, y), jambe « s » (celle du banc au départ) et jambe opposée décrites par la cheville relative à la hanche [dx, dy, pied à plat, pointe]
const sauPose = (t, s, x, y, A, B, T, arms, meta) => {
  const o = sauOther(s);
  const la = sauLeg(A[0], A[1]), lb = sauLeg(B[0], B[1]);
  const c = {
    lean: 0, T, nk: 0, hpa: 4,
    ['th' + s]: la.th, ['sn' + s]: la.sn, ['f' + s]: A[2], ['an' + s]: A[3],
    ['th' + o]: lb.th, ['sn' + o]: lb.sn, ['f' + o]: B[2], ['an' + o]: B[3],
    ['ar' + s]: arms[0], ['fa' + s]: arms[1], ['ar' + o]: arms[2], ['fa' + o]: arms[3],
  };
  const k = KW(t, c, meta);
  k.c.x = x;
  return k;
};
// un saut : au début la jambe « s » est sur le banc, à la fin c'est l'autre (même pose, côtés échangés)
const sauJump = (t0, s, lab) => {
  const L = (i) => (lab ? lab[i] : undefined);
  return [
    sauPose(t0 + 0.12, s, 0.70, 0.90, [0.25, -0.38, 1, 0], [-0.25, -0.77, 1, 0], 14, [10, 25, -10, 20], L(0)),
    sauPose(t0 + 0.26, s, 0.76, 1.10, [0.19, -0.57, 1, 0], [-0.20, -0.74, 0, 22], 10, [60, 70, -35, -20], L(1)),
    { ...sauPose(t0 + 0.38, s, 0.78, 1.33, [0.12, -0.74, 0, 45], [-0.12, -0.76, 0, 30], 6, [85, 90, -50, -30], L(2)), fly: -0.085 },
    sauPose(t0 + 0.47, s, 0.76, 1.25, [0.00, -0.60, 0, 42], [0.04, -0.66, 0, 25], 6, [70, 85, -42, -25], L(3)),
    sauPose(t0 + 0.56, s, 0.73, 1.12, [-0.16, -0.66, 0, 38], [0.24, -0.62, 0, 12], 7, [50, 70, -30, -20], L(4)),
    sauPose(t0 + 0.65, s, 0.71, 1.0, [-0.23, -0.74, 0, 32], [0.28, -0.58, 0, 6], 9, [30, 50, -20, -10]),
    { ...sauPose(t0 + 0.72, s, 0.70, 0.94, [-0.25, -0.80, 1, 0], [0.25, -0.41, 1, 0], 11, [-10, 20, 10, 25], L(5)), land: true },
    sauPose(t0 + 0.84, s, 0.70, 0.88, [-0.25, -0.75, 1, 0], [0.25, -0.35, 1, 0], 15, [-10, 20, 10, 25]),
  ];
};
function stepUpSaute() {
  const lab = [
    'Pousser sur la jambe du banc', 'Pousser fort : le corps décolle', 'En l’air : changer de jambe',
    'Le pied du banc descend, l’autre monte', 'Retomber sur l’autre pied, sur le banc, amortir',
  ];
  const k = [sauPose(0, 'R', 0.70, 0.90, [0.25, -0.38, 1, 0], [-0.25, -0.77, 1, 0], 14, [10, 25, -10, 20], { label: 'Pied droit sur le banc', drive: true })];
  k[0].drive = true;
  let s = 'R';
  for (let i = 0; i < 4; i++) {
    k.push(...sauJump(0.35 + i * 0.95, s, i === 0 ? lab : null));
    s = sauOther(s);
  }
  k.push(sauPose(0.35 + 4 * 0.95 + 0.4, s, 0.70, 0.90, [0.25, -0.38, 1, 0], [-0.25, -0.77, 1, 0], 14, [10, 25, -10, 20]));
  return { keys: k, props: [SAU_BANC], thumb: 0.35 };
}

export const DEFS = {
  'step-up-saute': stepUpSaute,
  burpee:() => ({ keys: chain(burpee('std'), burpee('std')), thumb: 1.5 }),
  'burpee-sans-saut': () => ({ keys: chain(burpee('sans'), burpee('sans')), thumb: 1.5 }),
  'burpee-pompe': () => ({ keys: chain(burpee('pompe'), burpee('pompe')), thumb: 1.5 }),
  'mountain-climber': () => ({ keys: mountainClimber(), thumb: 2.3 }),
  'jumping-jack': () => ({ keys: jumpingJack(), thumb: 0.55 }),
  'seal-jump': () => ({ keys: sealJump(), thumb: 0.7 }),
  corde,
  'corde-alterne': cordeAlterne,
  'corde-double': cordeDouble,
  'squat-jump': () => ({ keys: squatJump(), thumb: 1.3 }),
  'montees-genoux': () => ({ keys: runSteps(HIGH, { label: 'Courir en montant les genoux', peakLabel: 'Cuisse à l’horizontale à chaque pas, buste droit' }), thumb: 1.5 }),
  'pas-chasses': () => ({ keys: pasChasses(), thumb: 1.3 }),
  navette,
  slalom,
  'talons-fesses': () => ({ keys: runSteps(BUTT, { label: 'Courir en ramenant les talons', peakLabel: 'Le talon vient toucher la fesse' }), thumb: 1.5 }),
};

// ------------------------------------------------------------------ mountain climber (réécrit : vraie planche haute, aucune reptation)
// Planche haute : corps tendu à 22° de l'horizontale, bras verticaux sous les épaules, pieds sur les orteils.
const MC_A = 22;
const MC_PLANK = { lean: 90 - MC_A, T: 90 - MC_A, th: MC_A - 90, sn: MC_A - 90, ar: 0, fa: 0, sha: 6, wr: 85, hf: 1, an: 40 + MC_A, ff: 0, nk: -10 };
const mcKnee = S => ({ ['th' + S]: 72, ['sn' + S]: -85, ['an' + S]: 40, ['f' + S]: 0 }); // genou sous la poitrine, bassin un peu plus haut // genou devant la hanche, pied décollé
const MC_SQUAT = { lean: 30, T: 70, th: 105, sn: -35, ar: 0, fa: 0, wr: 85, hf: 1, an: 0, ff: 1, nk: -15 };
function mountainClimber() {
  const k = [
    KW(0, STAND, { label: 'Départ debout' }),
    KW(0.6, MC_SQUAT, { label: 'S’accroupir, poser les mains au sol' }),
    KW(1.0, { ...MC_SQUAT, thR: MC_A - 90, snR: MC_A - 90, anR: 40 + MC_A, fR: 0, lean: 50, T: 72 }, { label: 'Reculer une jambe, puis l’autre' }),
    KW(1.4, MC_PLANK, { label: 'Planche : mains sous les épaules, dos plat' }),
    KW(1.9, MC_PLANK),
  ];
  let t = 1.9;
  // aucun appui fixé : en planche, mains et pied d'appui ne bougent pas par rapport au bassin, seule la jambe qui monte bouge
  for (let i = 0; i < 6; i++) {
    const S = i % 2 ? 'L' : 'R', O = S === 'R' ? 'L' : 'R';
    // passage intermédiaire genou très plié : le pied glisse juste au-dessus du sol au lieu de passer dessous
    const MID = { ...MC_PLANK, ['th' + S]: 45, ['sn' + S]: -118, ['an' + S]: 45, ['f' + S]: 0 };
    k.push(KW(t + 0.1, MID));
    k.push(KW(t + 0.2, { ...MC_PLANK, ...mcKnee(S) }, i === 0 ? { label: 'Le genou passe devant la hanche, on alterne' } : {}));
    k.push(KW(t + 0.31, MID));
    k.push(KW(t + 0.42, MC_PLANK));
    t += 0.42;
  }
  k.push(KW(t + 0.4, MC_PLANK, { label: 'Retour en planche' }));
  k.push(KW(t + 0.8, { ...MC_SQUAT, thR: MC_A - 90, snR: MC_A - 90, anR: 40 + MC_A, fR: 0, lean: 50, T: 72 }, { label: 'Ramener les pieds sous les mains' }));
  k.push(KW(t + 1.2, MC_SQUAT));
  k.push(KW(t + 1.8, STAND, { label: 'Se relever' }));
  k.push(KW(t + 2.2, STAND));
  return k;
}
