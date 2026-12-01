// Animations de l'axe renfo (voir CLAUDE.md : « Écrire une animation »).
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';

// Image clé en angles vus de profil, à partir de la position debout (écart léger des pieds hpa = 5).
const S = (t, o = {}, meta) => KW(t, { ...ST, hpa: 5, ...o }, meta);
// Même pose avec les côtés droit / gauche échangés (thR ↔ thL, etc.).
const mir = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [/[RL]$/.test(k) ? k.slice(0, -1) + (k.endsWith('R') ? 'L' : 'R') : k, v]));
const other = s => (s === 'R' ? 'L' : 'R');

// ---- Squat : fesses en arrière, hanches sous les genoux, talons au sol, bras tendus devant
const SQ_UP = { ar: 8, fa: 20 };
const SQ_DN = { lean: 28, T: 50, th: 108, sn: -34, ar: 90, fa: 90, nk: -28 };
const squat = () => ({
  keys: [
    S(0, SQ_UP, { label: 'Debout, pieds largeur d’épaules' }),
    S(1.1, SQ_DN, { label: 'Les hanches passent sous les genoux, talons au sol' }),
    S(1.4, SQ_DN),
    S(2.5, { ...SQ_UP, ar: 60, fa: 60 }, { label: 'Retour debout, jambes tendues' }),
    S(2.8, SQ_UP),
    S(3.9, SQ_DN, { label: 'Deuxième répétition' }),
    S(4.2, SQ_DN),
    S(5.3, SQ_UP, { label: 'Retour debout, jambes tendues' }),
    S(5.8, SQ_UP),
  ],
  thumb: 1.3,
});

// ---- Box squat : banc bas derrière soi, on s'assoit une seconde
// Banc non solide : la pose fixe la hauteur de l’assise (le moteur ne sait pas « tomber » sur un banc voisin des pieds).
const BANC_DER = { k: 'box', x0: -0.75, x1: -0.28, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309', solid: false };
const BX_DN = { lean: 18, T: 34, th: 90, sn: -6, ar: 90, fa: 90, nk: -20 };
const boxSquat = () => ({
  keys: [
    S(0, SQ_UP, { label: 'Debout devant le banc, pieds largeur d’épaules' }),
    S(1.2, BX_DN, { label: 'Fesses en arrière : s’asseoir sur le banc' }),
    S(1.8, BX_DN),
    S(2.8, SQ_UP, { label: 'Se relever, jambes tendues' }),
    S(3.1, SQ_UP),
    S(4.2, BX_DN, { label: 'Deuxième répétition' }),
    S(4.8, BX_DN),
    S(5.8, SQ_UP, { label: 'Se relever, jambes tendues' }),
    S(6.2, SQ_UP),
  ],
  props: [BANC_DER],
  thumb: 1.5,
});

// ---- Fente avant alternée : le genou arrière touche le sol
const FA = { th: 96, sn: 2, an: 0, ff: 1 };               // jambe avant : genou au-dessus de la cheville
const FB = { th: -26, sn: -106, an: 70, ff: 0 };          // jambe arrière : genou au ras du sol, talon levé
const lungePose = (front, o = {}) => ({
  lean: 2, T: 4, ar: 20, fa: 30, nk: 0,
  ...Object.fromEntries(Object.entries(FA).map(([k, v]) => [k + front, v])),
  ...Object.fromEntries(Object.entries(FB).map(([k, v]) => [k + other(front), v])),
  ...o,
});
// grand pas : la jambe avant part devant, l'autre reste derrière
const stepPose = front => ({ ...lungePose(front, { th: 40, sn: 0 }), ['th' + other(front)]: -22, ['sn' + other(front)]: -22, ['f' + other(front)]: 0.5, ['an' + other(front)]: 25 });
const fente = () => ({
  keys: [
    S(0, SQ_UP, { label: 'Debout, pieds joints' }),
    S(0.5, stepPose('R'), { label: 'Grand pas en avant' }),
    S(1.3, lungePose('R'), { label: 'Le genou arrière touche le sol' }),
    S(1.5, lungePose('R')),
    S(2.3, SQ_UP, { label: 'Retour debout' }),
    S(2.6, SQ_UP),
    S(3.1, stepPose('L'), { label: 'Grand pas avec l’autre jambe' }),
    S(3.9, lungePose('L'), { label: 'Le genou arrière touche le sol' }),
    S(4.1, lungePose('L')),
    S(4.9, SQ_UP, { label: 'Retour debout' }),
    S(5.3, SQ_UP),
  ],
  thumb: 1.4,
});

// ---- Fente sautée : changement de jambes en l'air, 3 changements
// from = jambe avant au départ ; renvoie les images clés d'un saut (durée 1,15 s) depuis la fente t0
const jumpSwitch = (t0, from) => {
  const to = other(from);
  const f = from, g = to;
  const air = { T: 4, lean: 2, ar: 60, fa: 80, ff: 0 };
  return [
    S(t0, lungePose(from)),
    S(t0 + 0.22, { ...air, ['th' + f]: 14, ['sn' + f]: 14, ['th' + g]: -24, ['sn' + g]: -24, an: 55, ar: 100, fa: 100 }, { label: 'Sauter : pousser fort avec les deux jambes', fly: 0 }),
    S(t0 + 0.42, { ...air, ['th' + f]: -20, ['sn' + f]: -55, ['th' + g]: 48, ['sn' + g]: 10, an: 40 }, { label: 'Changer de jambes en l’air' }),
    S(t0 + 0.62, { ...air, ['th' + f]: -26, ['sn' + f]: -26, ['th' + g]: 66, ['sn' + g]: 8, ['an' + f]: 55, ['an' + g]: 10, ar: 40, fa: 50 }),
    { ...S(t0 + 0.72, lungePose(to, { ['th' + to]: 78, ['sn' + to]: 4, ['th' + from]: -22, ['sn' + from]: -90 }), { label: 'Réception en fente de l’autre côté, genou fléchi' }), land: true },
    S(t0 + 0.95, lungePose(to)),
  ];
};
const fenteSautee = () => {
  const keys = [
    S(0, SQ_UP, { label: 'Debout' }),
    S(0.5, stepPose('R'), { label: 'Départ en fente' }),
    S(1.1, lungePose('R')),
  ];
  let t = 1.3, from = 'R';
  const jumps = [];
  for (let i = 0; i < 3; i++) {
    jumps.push(...jumpSwitch(t, from));
    t += 1.15; from = other(from);
  }
  keys.push(...jumps);
  keys.push(S(t + 0.2, lungePose(from)), S(t + 0.9, SQ_UP, { label: 'Retour debout' }), S(t + 1.3, SQ_UP));
  return { keys, thumb: 1.3 + 0.42 };
};

// ---- Step-up : banc devant, un pied puis l'autre, on redescend en arrière
const BANC_DEV = { k: 'box', x0: 0.5, x1: 1.15, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309' };
// côté = jambe qui monte en premier ; t0 = début ; ~2,9 s
const stepUpSide = (t0, A, lab) => {
  const B = other(A);
  const k = (dt, o, m) => S(t0 + dt, { ar: 20, fa: 30, ...o }, m);
  return [
    k(0, {}),
    k(0.25, { ['th' + A]: 95, ['sn' + A]: -30, T: 6, lean: 3 }),                         // genou haut : le pied passe au-dessus du banc
    k(0.5, { ['th' + A]: 90, ['sn' + A]: 18, T: 8, lean: 4 }, lab ? { label: 'Poser tout le pied sur le banc' } : undefined),
    k(0.9, { ['th' + A]: 25, ['sn' + A]: 15, ['th' + B]: -15, ['sn' + B]: -45, ['an' + B]: 30, ['f' + B]: 0, T: 6 }, lab ? { label: 'Pousser sur cette jambe' } : undefined),
    k(1.25, {}, lab ? { label: 'Debout sur le banc, jambes tendues' } : undefined),
    k(1.45, {}),
    k(1.8, { ['th' + B]: -45, ['sn' + B]: -45, ['an' + B]: 30, ['f' + B]: 0, T: 6 }, lab ? { label: 'Redescendre en arrière : l’autre pied part derrière' } : undefined),
    k(2.2, { ['th' + A]: 92, ['sn' + A]: -35, ['th' + B]: -22, ['sn' + B]: -22, T: 22, lean: 15, ar: 70, fa: 70 }),
    k(2.55, { ['th' + A]: 60, ['sn' + A]: -55, T: 8, lean: 4 }),
    k(2.9, {}),
  ];
};
const stepUp = () => ({
  keys: [...stepUpSide(0, 'R', true), ...stepUpSide(3.0, 'L'), S(6.0, { ar: 20, fa: 30 })],
  props: [BANC_DEV],
  thumb: 1.3,
});

// ---- Fente bulgare : pied arrière (dessus du pied) sur un banc, 2 répétitions même jambe
const BANC_BUL = { k: 'box', x0: -1.45, x1: -0.93, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309' };
const BU_UP = { thR: 40, snR: 10, thL: -33, snL: -98, anL: 70, fL: 0, ar: 90, fa: 90, T: 4, lean: 3 };
const BU_DN = { thR: 98, snR: -2, thL: -51, snL: -146, anL: 70, fL: 0, ar: 90, fa: 90, T: 10, lean: 6 };
const fenteBulgare = () => ({
  keys: [
    S(0, BU_UP, { label: 'Pied arrière sur le banc, pied avant loin devant', plant: ['footL'] }),
    S(1.2, BU_DN, { label: 'Descendre tout droit : la hanche passe sous le genou avant' }),
    S(1.5, BU_DN),
    S(2.7, BU_UP, { label: 'Remonter, jambe avant presque tendue' }),
    S(3.0, BU_UP),
    S(4.2, BU_DN, { label: 'Deuxième répétition' }),
    S(4.5, BU_DN),
    S(5.7, BU_UP, { label: 'Remonter, jambe avant presque tendue' }),
    S(6.0, BU_UP),
  ],
  props: [BANC_BUL],
  thumb: 1.3,
});

// ---- Pont fessier / hip thrust : angles calculés pour que les pieds ne bougent pas
// pont fessier : épaules au sol, ligne épaules - bassin - genoux en haut
const PF_DN = { lean: -90, T: -90, th: 140, sn: 0, ar: 90, fa: 90, hf: 1, nk: 0, an: 0, ff: 1 };
const PF_UP = { lean: -112, T: -116, th: 116, sn: 0, ar: 90, fa: 90, hf: 1, nk: 0, an: 0, ff: 1 };
const pontFessier = () => ({
  keys: [
    S(0, PF_DN, { label: 'Allongé, épaules au sol, genoux fléchis, pieds à plat' }),
    S(1.0, PF_UP, { label: 'Monter le bassin : épaules - bassin - genoux alignés' }),
    S(1.5, PF_UP),
    S(2.5, PF_DN, { label: 'Redescendre' }),
    S(2.9, PF_DN),
    S(3.9, PF_UP, { label: 'Deuxième répétition' }),
    S(4.4, PF_UP),
    S(5.4, PF_DN, { label: 'Redescendre' }),
    S(5.8, PF_DN),
  ],
  thumb: 1.2,
});

// hip thrust : haut du dos sur un banc derrière
const BANC_HT = { k: 'box', x0: -1.2, x1: -0.7, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309' };
const HT_DN = { lean: -35, T: -35, th: 124, sn: 39, ar: 90, fa: 90, nk: 0, an: 0, ff: 1 };
const HT_UP = { lean: -90, T: -90, th: 90, sn: 0, ar: 90, fa: 90, nk: 0, an: 0, ff: 1 };
const hipThrust = (free = false) => {
  const f = free ? { thL: 100, snL: 100, anL: 20, fL: 0 } : {};
  const dn = { ...HT_DN, ...f }, up = { ...HT_UP, ...f };
  return {
    keys: [
      S(0, dn, { label: 'Haut du dos sur le banc, fesses près du sol, pieds à plat' }),
      S(1.0, up, { label: 'Monter le bassin : épaules - bassin - genoux alignés' }),
      S(1.6, up, { label: 'Tenir un instant' }),
      S(2.6, dn, { label: 'Redescendre sans poser les fesses' }),
      S(3.0, dn),
      S(4.0, up, { label: 'Deuxième répétition' }),
      S(4.6, up),
      S(5.6, dn, { label: 'Redescendre sans poser les fesses' }),
      S(6.0, dn),
    ],
    props: [BANC_HT],
    thumb: 1.4,
  };
};

// ---- Chaise au mur : dos contre le mur, genoux à angle droit
const MUR = { k: 'box', x0: -0.27, x1: -0.12, z0: -0.9, z1: 0.9, h: 2.2, color: '#64748b', solid: false, wall: true };
// jambes d'abord tendues et inclinées (pieds devant), puis genoux à 90° : le bassin ne bouge pas en x
const CH = { UP: { th: 30.5, sn: 30.5 }, A: { th: 50, sn: 13.9 }, B: { th: 70, sn: 3.6 }, DN: { th: 90, sn: 0 } };
const chBase = { T: 0, lean: 0, ar: 2, fa: 4, sha: 14, nk: 0 };
const chaise = (free = false) => {
  const k = (t, o, m) => S(t, { ...chBase, ...o }, m);
  const lift = free ? { thL: 90, snL: 90, anL: 10, fL: 0 } : {};
  const keys = [
    k(0, CH.UP, { label: 'Dos contre le mur, jambes tendues, pieds devant' }),
    k(0.5, CH.A), k(0.9, CH.B),
    k(1.3, CH.DN, { label: 'Cuisses horizontales, genoux à angle droit' }),
  ];
  let t = 1.3;
  if (free) { t += 0.6; keys.push(k(t, { ...CH.DN, ...lift }, { label: 'Tendre une jambe devant' })); }
  t += 3; keys.push(k(t, { ...CH.DN, ...lift }, { label: 'Tenir 3 secondes' }));
  if (free) { t += 0.5; keys.push(k(t, CH.DN, { label: 'Reposer le pied' })); }
  keys.push(k(t + 0.5, CH.B, { label: 'Remonter en glissant le dos' }), k(t + 0.9, CH.A), k(t + 1.3, CH.UP));
  keys.push(k(t + 1.6, CH.UP));
  return { keys, props: [MUR], thumb: 1.3 + (free ? 1.5 : 0.7) };
};

// ---- Broad jump : saut en longueur pieds joints
const J = (t, o = {}, m) => KW(t, { ...ST, ...o }, m);
const broadJump = () => ({
  keys: [
    J(0, { ar: 8, fa: 20 }, { label: 'Debout, pieds joints' }),
    J(0.7, { lean: 28, T: 48, th: 98, sn: -36, ar: -55, fa: -50, nk: -25 }, { label: 'Fléchir, bras en arrière' }),
    J(1.0, { lean: 30, T: 52, th: 100, sn: -38, ar: -62, fa: -58, nk: -25 }),
    J(1.25, { lean: 34, T: 36, th: -36, sn: -36, ar: 160, fa: 160, an: 55, ff: 0, nk: -10 }, { label: 'Lancer les bras vers l’avant et pousser fort', fly: 1.2 }),
    J(1.5, { lean: 20, T: 20, th: 70, sn: -10, ar: 130, fa: 130, an: 40, ff: 0 }),
    J(1.75, { lean: 14, T: 24, th: 52, sn: 8, ar: 100, fa: 100, an: 15, ff: 0 }),
    { ...J(1.95, { lean: 22, T: 38, th: 78, sn: -14, ar: 90, fa: 90, an: 10, ff: 0.7, nk: -15 }, { label: 'Réception pieds joints, genoux fléchis' }), land: true },
    J(2.25, { lean: 28, T: 50, th: 104, sn: -36, ar: 90, fa: 90, ff: 1, nk: -25 }),
    J(2.9, { lean: 28, T: 50, th: 104, sn: -36, ar: 90, fa: 90, ff: 1, nk: -25 }, { label: 'Se stabiliser' }),
    J(3.9, { ar: 8, fa: 20 }, { label: 'Se relever' }),
    J(4.4, { ar: 8, fa: 20 }),
  ],
  thumb: 1.3,
});

// ---- High jump : petits sauts rebondis par-dessus des obstacles bas en mousse
const OBS = x => ({ k: 'box', x0: x - 0.075, x1: x + 0.075, z0: -0.45, z1: 0.45, h: 0.25, color: '#f97316', solid: false });
const HJ_LOW = { lean: 24, T: 38, th: 78, sn: -30, ar: -40, fa: -35, nk: -20 };
const highJump = () => {
  const keys = [J(0, { ar: 8, fa: 20 }, { label: 'Debout, pieds joints, devant l’obstacle' })];
  let t = 0.5;
  for (let i = 0; i < 3; i++) {
    keys.push(J(t, HJ_LOW, i === 0 ? { label: 'Fléchir, bras en arrière' } : undefined));
    keys.push(J(t + 0.2, { lean: 8, T: 12, th: -12, sn: -12, ar: 150, fa: 150, an: 55, ff: 0 }, { label: i === 0 ? 'Pousser fort, monter les genoux' : undefined, fly: 0.9 }));
    keys.push(J(t + 0.42, { lean: 12, T: 18, th: 100, sn: -75, ar: 110, fa: 110, an: 30, ff: 0, nk: -8 }, i === 0 ? { label: 'Genoux montés au-dessus de l’obstacle' } : undefined));
    keys.push(J(t + 0.62, { lean: 10, T: 14, th: 40, sn: 0, ar: 90, fa: 90, an: 20, ff: 0 }));
    keys.push({ ...J(t + 0.75, { lean: 20, T: 30, th: 70, sn: -22, ar: 80, fa: 80, an: 8, ff: 0.8 }, i === 0 ? { label: 'Réception souple' } : undefined), land: true });
    t += 0.75 + 0.2;
  }
  keys.push(J(t + 0.25, { lean: 24, T: 38, th: 86, sn: -30, ar: 80, fa: 80, ff: 1 }), J(t + 0.9, { ar: 8, fa: 20 }, { label: 'Se stabiliser' }), J(t + 1.3, { ar: 8, fa: 20 }));
  return { keys, props: [OBS(0.45), OBS(1.35), OBS(2.25)], thumb: 0.5 + 0.42 };
};

// ---- Planche (gainage) sur les avant-bras / sur les genoux
const KNEEL = { T: 0, lean: 0, th: 0, sn: -90, an: 80, ff: 0, ar: 0, fa: 10, nk: 0, hf: 0 };
const KPLANK = { T: 72, lean: 72, th: -72, sn: -90, an: 80, ff: 0, ar: 0, fa: 90, nk: 15, hf: 1 };
const PLANK = { T: 82, lean: 82, th: -82, sn: -82, an: 5, ff: 0, ar: 0, fa: 90, nk: 15, hf: 1 };
const planche = (onKnees = false) => {
  const keys = [
    J(0, KNEEL, { label: 'À genoux' }),
    J(0.5, { T: 40, lean: 40, th: -36, sn: -90, an: 80, ff: 0, ar: 30, fa: 60, nk: 0 }),
    J(1.0, KPLANK, { label: 'Avant-bras au sol, coudes sous les épaules' }),
  ];
  let t = 1.0;
  if (!onKnees) { t += 0.8; keys.push(J(t, PLANK, { label: 'Jambes tendues en arrière : corps aligné épaules - bassin - chevilles' })); }
  else keys.push(J(1.4, KPLANK, { label: 'Corps aligné des épaules aux genoux' }));
  t += 3; keys.push(J(t, onKnees ? KPLANK : PLANK, { label: 'Tenir environ 3 secondes' }));
  if (!onKnees) { t += 0.7; keys.push(J(t, KPLANK, { label: 'Reposer les genoux' })); }
  t += 0.7; keys.push(J(t, { ...KNEEL, ar: 20, fa: 30 }, { label: 'Revenir à genoux' }));
  keys.push(J(t + 0.4, KNEEL));
  return { keys, thumb: onKnees ? 2.4 : 3.0 };
};

// ---- Gainage dynamique : planche bras tendus, un bras devant + la jambe opposée derrière
const HP = { T: 71, lean: 71, th: -71, sn: -71, an: 5, ff: 0, ar: 0, fa: 0, hf: 1, nk: 20, sha: 8 };
const gainageDyn = () => {
  const lift = (R, Lg) => ({ ['ar' + R]: 106, ['fa' + R]: 106, ['h' + R]: 0, ['th' + Lg]: -93, ['sn' + Lg]: -93, ['f' + Lg]: 0 });
  const side = (t, R, Lg) => [
    J(t + 0.6, lift(R, Lg), { label: 'Lever un bras devant et la jambe opposée derrière' }),
    J(t + 1.4, lift(R, Lg)),
    J(t + 2.0, HP, { label: 'Reposer, le bassin n’a pas bougé' }),
  ];
  return {
    keys: [J(0, HP, { label: 'Planche bras tendus, mains sous les épaules' }), J(0.4, HP), ...side(0.4, 'R', 'L'), J(3.0, HP), ...side(3.0, 'L', 'R'), J(5.6, HP)],
    thumb: 1.8,
  };
};

// ---- Russian twist : assis, buste à 45°, torsion du buste pour toucher le sol à côté de la hanche
const RT_BASE = { lean: -42, T: -45, nk: -5, sha: 8, hf: 0 };
const RT_LEGS_AIR = { th: 135, sn: 75, an: 20, ff: 0 };
const RT_LEGS_FLOOR = { th: 128, sn: -33, an: -20, ff: 0 };
const russianTwist = (air = true) => {
  const legs = air ? RT_LEGS_AIR : RT_LEGS_FLOOR;
  const pose = tw => ({ ...RT_BASE, ...legs, spt: tw, ar: tw ? 25 : 60, fa: tw ? 30 : 75 });
  const keys = [J(0, pose(0), { label: air ? 'Assis, buste penché en arrière, pieds suspendus' : 'Assis, buste penché en arrière, talons au sol' })];
  let t = 0.5;
  [60, 0, -60, 0, 60, 0, -60, 0].forEach(tw => {
    t += 0.62;
    keys.push(J(t, pose(tw), tw ? { label: tw > 0 ? 'Pivoter : toucher le sol à côté de la hanche gauche' : 'Pivoter : toucher le sol à côté de la hanche droite' } : undefined));
  });
  keys.push(J(t + 0.3, pose(0)));
  return { keys, thumb: 1.1 };
};

export const DEFS = {
  'squat': squat,
  'box-squat': boxSquat,
  'fente': fente,
  'fente-sautee': fenteSautee,
  'step-up': stepUp,
  'fente-bulgare': fenteBulgare,
  'hip-thrust': () => hipThrust(),
  'pont-fessier': pontFessier,
  'hip-thrust-une-jambe': () => hipThrust(true),
  'chaise': () => chaise(false),
  'chaise-une-jambe': () => chaise(true),
  'broad-jump': broadJump,
  'high-jump': highJump,
  'planche': () => planche(false),
  'planche-genoux': () => planche(true),
  'gainage-dynamique': gainageDyn,
  'russian-twist': () => russianTwist(true),
  'russian-twist-pieds-sol': () => russianTwist(false),
};
