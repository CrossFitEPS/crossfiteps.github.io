// Animations de l'axe renfo (voir CLAUDE.md : « Écrire une animation »).
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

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

// ---- Outils : placer le bassin pour qu'un point d'appui reste à une abscisse du sol voulue (déplacement piloté « drive »)
const relPt = (key, name) => fk({ ...REST, ...key.c }, [0, 1, 0], {}).P[name];
// x du bassin tel que le point `pt` (to / an / he + côté) soit à l'abscisse X du monde
const onX = (key, pt, X) => ({ ...key, c: { ...key.c, x: X - relPt(key, pt)[0] } });
const atX = (key, X) => ({ ...key, c: { ...key.c, x: X } });

// ---- Fente avant alternée : le genou arrière touche le sol, on revient au point de départ après chaque fente
const FA = { th: 96, sn: 2, an: 0, f: 1 };               // jambe avant : genou au-dessus de la cheville
const FB = { th: -26, sn: -100, an: 10, f: 0 };           // jambe arrière : genou au ras du sol, orteils au sol, talon levé
const lungePose = (front, o = {}) => ({
  lean: 2, T: 4, ar: 20, fa: 30, nk: 0,
  ...Object.fromEntries(Object.entries(FA).map(([k, v]) => [k + front, v])),
  ...Object.fromEntries(Object.entries(FB).map(([k, v]) => [k + other(front), v])),
  ...o,
});
// grand pas : la jambe avant part devant, l'autre reste derrière (pointe au sol)
const stepPose = front => ({ ...lungePose(front, { lean: 0, T: 4 }), ['th' + front]: 55, ['sn' + front]: 15, ['an' + front]: 20, ['f' + front]: 0.3, ['th' + other(front)]: -22, ['sn' + other(front)]: -22, ['f' + other(front)]: 0.5, ['an' + other(front)]: 25 });
// retour : la jambe avant est levée et revient près de l’autre, la pointe arrière reste fixe
const backPose = front => ({ ...lungePose(front, { lean: 0, T: 2, ar: 12, fa: 20 }), ['th' + front]: 38, ['sn' + front]: -25, ['an' + front]: 25, ['f' + front]: 0, ['th' + other(front)]: -16, ['sn' + other(front)]: -16, ['f' + other(front)]: 0.5, ['an' + other(front)]: 25 });
// juste avant de reposer le pied avant près de l’autre (pieds presque joints, jambe avant légèrement levée)
const hoverPose = front => ({ ...lungePose(front, { lean: 0, T: 1, ar: 8, fa: 20 }), ['th' + front]: 24, ['sn' + front]: -25, ['an' + front]: 15, ['f' + front]: 0, ['th' + other(front)]: -3, ['sn' + other(front)]: -3, ['f' + other(front)]: 0.6, ['an' + other(front)]: 10 });
// avant le pas : le pied avant décolle (genou levé) juste au-dessus de sa place
const raisePose = front => ({ ...lungePose(front, { lean: 0, T: 1, ar: 8, fa: 20 }), ['th' + front]: 4, ['sn' + front]: 4, ['an' + front]: 35, ['f' + front]: 0, ['th' + other(front)]: 0, ['sn' + other(front)]: 0, ['f' + other(front)]: 1, ['an' + other(front)]: 0 });
const liftPose = front => ({ ...raisePose(front), ['th' + front]: 30, ['sn' + front]: -30, ['an' + front]: 5 });
const TOE0 = 0.15; // abscisse de la pointe du pied au départ (pieds sous le bassin)
// départ debout → fente basse (genou arrière au sol) : t0 = début, la fente est tenue à t0 + 1,55
const fenteGo = (t0, front, lab) => {
  const back = other(front);
  const k = (dt, o, m) => onX(S(t0 + dt, o, m), 'to' + back, TOE0);
  return [
    k(0.4, liftPose(front)),
    k(0.75, stepPose(front), lab && { label: 'Grand pas en avant' }),
    k(1.2, lungePose(front, { lean: 2 })),
    k(1.4, lungePose(front), lab && { label: 'Le genou arrière touche le sol' }),
    k(1.55, lungePose(front)),
  ];
};
// fente basse (tenue à t0) → retour debout pieds joints, le pied avant revient près de l’autre (≈ 1,6 s)
const fenteBack = (t0, front, lab) => {
  const k = (dt, o, m) => onX(S(t0 + dt, o, m), 'to' + other(front), TOE0);
  return [
    k(0.25, lungePose(front, { ['an' + front]: 35, ['f' + front]: 0 })),
    k(0.6, backPose(front), lab && { label: 'Pousser sur la jambe avant : le pied revient près de l’autre' }),
    k(1.05, hoverPose(front)),
    atX(S(t0 + 1.4, SQ_UP, lab && { label: 'Retour debout, pieds joints' }), 0),
    atX(S(t0 + 1.6, SQ_UP), 0),
  ];
};
// une fente complète (≈ 3 s) à partir de t0
const fenteRep = (t0, front, lab) => [...fenteGo(t0, front, lab), ...fenteBack(t0 + 1.55, front, lab)];
const fente = () => ({
  keys: [
    atX(S(0, SQ_UP, { label: 'Debout, pieds joints', drive: true }), 0),
    ...fenteRep(0.1, 'R', true),
    ...fenteRep(3.2, 'L', false),
  ],
  thumb: 1.5,
});

// ---- Fente sautée : changement de jambes en l'air, 3 changements, sur place
// renvoie les images clés d'un saut depuis la fente tenue à t0 (la fente d'arrivée est tenue à t0 + 0,95)
const jumpSwitch = (t0, from) => {
  const to = other(from);
  const f = from, g = to;
  const air = { T: 4, lean: 2, ar: 60, fa: 80, ff: 0 };
  return [
    atX(S(t0 + 0.2, { ...air, ['th' + f]: 43, ['sn' + f]: 14, ['th' + g]: -42, ['sn' + g]: -75, ['an' + f]: 15, ['an' + g]: 25, ar: 100, fa: 100 }, { label: 'Sauter : pousser fort avec les deux jambes', fly: 0 }), 0.83),
    S(t0 + 0.34, { ...air, ['th' + f]: 15, ['sn' + f]: -75, ['th' + g]: 35, ['sn' + g]: -35, ['an' + f]: 30, ['an' + g]: 25, ar: 80, fa: 90 }),
    S(t0 + 0.47, { ...air, ['th' + f]: -20, ['sn' + f]: -55, ['th' + g]: 48, ['sn' + g]: 10, an: 40 }, { label: 'Changer de jambes en l’air' }),
    S(t0 + 0.68, { ...air, ['th' + f]: -30, ['sn' + f]: -78, ['th' + g]: 66, ['sn' + g]: 8, ['an' + f]: 20, ['an' + g]: 10, ar: 40, fa: 50 }),
    { ...S(t0 + 0.8, lungePose(to, { ['th' + to]: 78, ['sn' + to]: 4, ['th' + from]: -22, ['sn' + from]: -90 }), { label: 'Réception en fente de l’autre côté, genou fléchi' }), land: true },
    S(t0 + 1.0, lungePose(to)),
    S(t0 + 1.15, lungePose(to)),
  ];
};
const fenteSautee = () => {
  const keys = [atX(S(0, SQ_UP, { label: 'Debout', drive: true }), 0), ...fenteGo(0.1, 'R', true)];
  let t = 1.65, from = 'R';
  for (let i = 0; i < 3; i++) {
    keys.push(...jumpSwitch(t, from));
    t += 1.15; from = other(from);
  }
  keys.push(...fenteBack(t, from, false));
  return { keys, thumb: 1.65 + 0.42 };
};

// ---- Outil : angles (cuisse, tibia) pour poser une cheville à (dx, dy) de la hanche, genou vers l'avant
const legAngles = (dx, dy) => {
  const a = 0.41, b = 0.4;
  let D = Math.hypot(dx, dy);
  if (D > a + b - 0.005) { const k = (a + b - 0.005) / D; dx *= k; dy *= k; D = a + b - 0.005; }
  const phi = Math.atan2(dx, -dy);
  const al = Math.acos(Math.max(-1, Math.min(1, (a * a + D * D - b * b) / (2 * a * D))));
  const be = Math.acos(Math.max(-1, Math.min(1, (b * b + D * D - a * a) / (2 * b * D))));
  return { th: (phi + al) * 180 / Math.PI, sn: (phi - be) * 180 / Math.PI };
};

// ---- Step-up : banc devant, un pied puis l'autre, on redescend en arrière (même chemin à l'envers)
const BANC_DEV = { k: 'box', x0: 0.5, x1: 1.15, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309' };
// Poses décrites par le bassin (x, y) et les chevilles en coordonnées du monde [x, y, posé à plat] : A = jambe qui monte en premier
const SU_KEYS = [
  { t: 0, x: 0, y: 0.94, A: [0, 0.086, 1], B: [0, 0.086, 1], T: 0 },
  { t: 0.3, x: 0.05, y: 0.94, A: [0.18, 0.6, 0], B: [0, 0.086, 1], T: 6 },
  { t: 0.58, x: 0.22, y: 0.9, A: [0.72, 0.64, 0], B: [0, 0.086, 1], T: 12 },
  { t: 0.75, x: 0.3, y: 0.878, A: [0.8, 0.486, 1], B: [0, 0.086, 1], T: 14 },
  { t: 0.95, x: 0.45, y: 1.08, A: [0.8, 0.486, 1], B: [0.04, 0.36, 0], T: 12 },
  { t: 1.15, x: 0.7, y: 1.22, A: [0.8, 0.486, 1], B: [0.55, 0.82, 0], T: 8 },
  { t: 1.35, x: 0.8, y: 1.32, A: [0.8, 0.486, 1], B: [0.8, 0.62, 0], T: 3 },
  { t: 1.5, x: 0.8, y: 1.335, A: [0.8, 0.486, 1], B: [0.8, 0.486, 1], T: 0 },
];
const suPose = (sp, A, lab, t) => {
  const B = other(A), hipY = sp.y - 0.045;
  const la = legAngles(sp.A[0] - sp.x, sp.A[1] - hipY), lb = legAngles(sp.B[0] - sp.x, sp.B[1] - hipY);
  const o = { lean: 0, T: sp.T, ar: 15, fa: 25, nk: 0, ['th' + A]: la.th, ['sn' + A]: la.sn, ['f' + A]: sp.A[2], ['an' + A]: sp.A[2] ? 0 : 15, ['th' + B]: lb.th, ['sn' + B]: lb.sn, ['f' + B]: sp.B[2], ['an' + B]: sp.B[2] ? 0 : 15 };
  return atX(S(t, o, lab), sp.x);
};
// une montée + descente (3,3 s) à partir de t0, jambe A d'abord
const stepUpRep = (t0, A, lab) => {
  const L = (i) => lab && lab[i];
  const up = SU_KEYS.map((sp, i) => suPose(sp, A, L(i), t0 + sp.t * 1));
  const down = SU_KEYS.slice(0, -1).reverse().map((sp, i) => suPose(sp, A, lab && i === 1 ? { label: 'Redescendre en arrière : l’autre pied part derrière' } : undefined, t0 + 3.3 - sp.t));
  return [...up, suPose(SU_KEYS[7], A, undefined, t0 + 1.8), ...down];
};
const stepUp = () => {
  const lab = { 1: { label: 'Genou haut : le pied passe au-dessus du banc' }, 3: { label: 'Poser tout le pied sur le banc' }, 4: { label: 'Pousser sur cette jambe' }, 7: { label: 'Debout sur le banc, jambes tendues' } };
  const keys = stepUpRep(0, 'R', lab);
  keys[0] = { ...keys[0], drive: true };
  return { keys: [...keys, ...stepUpRep(3.3, 'L').slice(1)], props: [BANC_DEV], thumb: 1.3 };
};

// ---- Fente bulgare : pied arrière (dessus du pied) sur un banc, 2 répétitions même jambe
const BANC_BUL = { k: 'box', x0: -1.1, x1: -0.58, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309', solid: false }; // non solide : le pied arrière est maintenu à la hauteur du banc par pinAir
const BU_UP = { thR: 40, snR: 10, thL: -32, snL: -94, anL: 70, fL: 0, ar: 90, fa: 90, T: 4, lean: 3 };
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
  pinAir: ['footL'],
  thumb: 1.3,
});

// ---- Pont fessier / hip thrust : angles calculés pour que les pieds ne bougent pas
// pont fessier : épaules au sol, ligne épaules - bassin - genoux en haut
const PF_DN = { lean: -90, T: -90, th: 152, sn: 0, ar: 90, fa: 90, hf: 1, nk: 10, an: 0, ff: 1 };
const PF_UP = { lean: -112, T: -116, th: 116, sn: 0, ar: 90, fa: 90, hf: 1, nk: 35, an: 0, ff: 1 };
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
const BANC_HT = { k: 'box', x0: -0.62, x1: -0.12, z0: -0.3, z1: 0.3, h: 0.4, color: '#b45309', solid: false }; // non solide : la pose fixe la hauteur du haut du dos
const HT_DN = { lean: -27, T: -27, th: 115, sn: 35, ar: 90, fa: 90, nk: 0, an: 0, ff: 1 };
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
  const lift = free ? { thL: 92, snL: 92, anL: 10, fL: 0 } : {};
  const half = { thL: 110, snL: 2, anL: 10, fL: 0 }; // genou levé, tibia pendant : le pied décolle à la verticale
  const keys = [
    k(0, CH.UP, { label: 'Dos contre le mur, jambes tendues, pieds devant', drive: true }),
    k(0.4, CH.A), k(0.7, CH.B),
    k(1.0, CH.DN, { label: 'Cuisses horizontales, genoux à angle droit' }),
  ];
  let t = 1.0;
  if (free) {
    t += 0.25; keys.push(k(t, CH.DN));
    t += 0.4; keys.push(k(t, { ...CH.DN, ...half }));
    t += 0.5; keys.push(k(t, { ...CH.DN, ...lift }, { label: 'Tendre une jambe devant' }));
  }
  t += free ? 2.7 : 3; keys.push(k(t, { ...CH.DN, ...lift }, { label: 'Tenir 3 secondes' }));
  if (free) {
    t += 0.5; keys.push(k(t, { ...CH.DN, ...half }));
    t += 0.4; keys.push(k(t, CH.DN, { label: 'Reposer le pied' }));
  }
  keys.push(k(t + 0.4, CH.B, { label: 'Remonter en glissant le dos' }), k(t + 0.7, CH.A), k(t + 1.0, CH.UP));
  keys.push(k(t + 1.3, CH.UP));
  return { keys, props: [MUR], thumb: 1.0 + (free ? 1.5 : 0.7) };
};

// ---- Broad jump : saut en longueur pieds joints
const J = (t, o = {}, m) => KW(t, { ...ST, ...o }, m);
const broadJump = () => ({
  keys: [
    J(0, { ar: 8, fa: 20 }, { label: 'Debout, pieds joints' }),
    J(0.7, { lean: 28, T: 48, th: 98, sn: -36, ar: -55, fa: -50, nk: -25 }, { label: 'Fléchir, bras en arrière' }),
    J(1.0, { lean: 30, T: 52, th: 100, sn: -38, ar: -62, fa: -58, nk: -25 }),
    J(1.12, { lean: 32, T: 44, th: 40, sn: -10, ar: 50, fa: 55, an: 20, ff: 1, nk: -18 }),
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

// ---- Box jump : sauter pieds joints sur une caisse solide, se redresser debout dessus (la descente en marchant est écrite dans la fiche)
const BOX = { k: 'box', x0: 0.8, x1: 1.35, z0: -0.35, z1: 0.35, h: 0.5, color: '#b45309' };
const boxJump = () => ({
  keys: [
    J(0, { ar: 8, fa: 20 }, { label: 'Debout, pieds joints, face à la caisse' }),
    J(0.7, { lean: 26, T: 44, th: 88, sn: -34, ar: -55, fa: -50, nk: -25 }, { label: 'Fléchir, bras en arrière' }),
    J(0.95, { lean: 28, T: 46, th: 90, sn: -36, ar: -62, fa: -58, nk: -25 }),
    J(1.2, { lean: 10, T: 14, th: -10, sn: -10, ar: 160, fa: 160, an: 55, ff: 0, nk: -10 }, { label: 'Lancer les bras et sauter, genoux vers la poitrine', fly: 0.6 }),
    J(1.45, { lean: 14, T: 22, th: 100, sn: -60, ar: 120, fa: 120, an: 30, ff: 0 }),
    { ...J(1.7, { lean: 22, T: 36, th: 88, sn: -26, ar: 90, fa: 90, an: 10, ff: 0.8, nk: -15 }, { label: 'Réception pieds à plat sur la caisse, genoux fléchis' }), land: true },
    J(2.0, { lean: 26, T: 44, th: 96, sn: -32, ar: 90, fa: 90, ff: 1, nk: -20 }),
    J(2.8, { ar: 8, fa: 20 }, { label: 'Se redresser debout sur la caisse, hanches tendues' }),
    J(3.3, { ar: 8, fa: 20 }, { label: 'Tenir debout sur la caisse, puis redescendre en marchant en arrière' }),
    J(4.0, { ar: 8, fa: 20 }),
  ],
  props: [BOX],
  thumb: 1.7,
});

// ---- High jump : petits sauts rebondis par-dessus des obstacles bas en mousse
// obstacle placé automatiquement à mi-course du saut n° i+1 (at / ref / dx : voir bakeDef)
const OBS = i => ({ k: 'box', at: 'fly#' + (i + 1), ref: 'root', dx: 0.45, x0: -0.075, x1: 0.075, z0: -0.45, z1: 0.45, h: 0.25, color: '#f97316', solid: false });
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
  return { keys, props: [0, 1, 2].map(OBS), thumb: 0.5 + 0.42 };
};

// ---- Planche (gainage) sur les avant-bras / sur les genoux
const KNEEL = { T: 0, lean: 0, th: 0, sn: -90, an: 80, ff: 0, ar: 0, fa: 10, nk: 0, hf: 0 };
const KPLANK = { T: 72, lean: 72, th: -72, sn: -90, an: 80, ff: 0, ar: 0, fa: 90, nk: 15, hf: 1 };
const PLANK = { T: 84.5, lean: 84.5, th: -84.5, sn: -84.5, an: -8, ff: 0, ar: 0, fa: 90, nk: 15, hf: 1 };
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
  const lift = (R, Lg) => ({ ...HP, ['ar' + R]: 106, ['fa' + R]: 106, ['h' + R]: 0, ['th' + Lg]: -93, ['sn' + Lg]: -93, ['f' + Lg]: 0 });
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
const RT_LEGS_FLOOR = { th: 138, sn: -28, an: 0, ff: 1 };
const russianTwist = (air = true) => {
  const legs = air ? RT_LEGS_AIR : RT_LEGS_FLOOR;
  const pose = tw => ({ ...RT_BASE, ...legs, spt: tw, ar: tw ? 80 : 60, fa: tw ? 80 : 75 });
  const keys = [J(0, pose(0), { label: air ? 'Assis, buste penché en arrière, pieds suspendus' : 'Assis, buste penché en arrière, talons au sol' })];
  let t = 0.5;
  [60, 0, -60, 0, 60, 0, -60, 0].forEach(tw => {
    t += 0.62;
    keys.push(J(t, pose(tw), tw ? { label: tw > 0 ? 'Pivoter : toucher le sol à côté de la hanche gauche' : 'Pivoter : toucher le sol à côté de la hanche droite' } : undefined));
  });
  keys.push(J(t + 0.3, pose(0)));
  return { keys, thumb: 1.1 };
};

// ---- Gainage / abdos : allongé sur le dos (pieds à plat), à quatre pattes, sur le ventre
const LY = { lean: -90, T: -90, th: 152, sn: 0, an: 0, ff: 1, hf: 0, nk: 10, ar: 160, fa: -40, sha: 20 }; // genoux fléchis, bras croisés sur la poitrine
const rest = (t, o = {}, m) => J(t, { ...LY, ...o }, m);
// répétitions simples : bas → haut (up) → bas
const reps = (up, n, lab) => {
  const k = [rest(0, {}, { label: lab.a })];
  let t = 0.3;
  for (let i = 0; i < n; i++) {
    k.push(rest(t, {}), rest(t + 0.9, up, i === 0 ? { label: lab.b } : undefined), rest(t + 1.2, up), rest(t + 2.1, {}, i === 0 ? { label: lab.c } : undefined));
    t += 2.4;
  }
  k.push(rest(t, {}));
  return k;
};
const CR = { T: -60, nk: 25 };
const crunch = () => ({ keys: reps(CR, 2, { a: 'Allongé, genoux fléchis, pieds à plat, mains sur la poitrine', b: 'Enrouler le haut du dos : les omoplates décollent', c: 'Redescendre, le bas du dos reste au sol' }), thumb: 1.2 });

const crunchOblique = () => {
  const k = [rest(0, {}, { label: 'Allongé, genoux fléchis, pieds à plat' })];
  let t = 0.3;
  [[1, 'droit vers le genou gauche'], [-1, 'gauche vers le genou droit'], [1, ''], [-1, '']].forEach(([d, l]) => {
    k.push(rest(t, {}), rest(t + 0.65, { ...CR, spt: 32 * d }, l ? { label: 'Enrouler en tournant : coude ' + l } : undefined), rest(t + 0.9, { ...CR, spt: 32 * d }), rest(t + 1.5, {}));
    t += 1.6;
  });
  k.push(rest(t, {}));
  return { keys: k, thumb: 1.1 };
};

// bicyclette : jambe pliée (genou vers la poitrine) / jambe tendue, en alternance ; départ et arrivée jambes en l'air (pas d'appui à lâcher)
const BI_BENT = { th: 160, sn: 85, an: 0, ff: 0 }, BI_LONG = { th: 118, sn: 118, an: 20, ff: 0 }, BI_TABLE = { th: 175, sn: 90, an: 0, ff: 0 };
const bicyclette = () => {
  const side = (o, S2) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k + S2, v]));
  const HANDS_T = { ar: 165, fa: 255, sha: 60 }; // mains aux tempes : bras vers le plafond, avant-bras repliés vers la tête (coude plié dans le bon sens)
  const table = { ...side(BI_TABLE, 'R'), ...side(BI_TABLE, 'L') };
  const pose = d => ({ T: -62, nk: 20, ...HANDS_T, spt: 28 * d, ...side(d > 0 ? BI_BENT : BI_LONG, 'L'), ...side(d > 0 ? BI_LONG : BI_BENT, 'R') });
  const k = [rest(0, { ...table, ...HANDS_T }, { label: 'Allongé, mains aux tempes, jambes en l’air (genoux à 90°)' }), rest(0.6, { ...table, ...HANDS_T, T: -62, nk: 20 }, { label: 'Épaules décollées, jambes en l’air' })];
  let t = 0.6;
  [1, -1, 1, -1, 1, -1].forEach((d, i) => { t += 0.65; k.push(rest(t, pose(d), i < 2 ? { label: d > 0 ? 'Coude vers le genou opposé, l’autre jambe se tend' : 'Pédaler : on change de côté' } : undefined)); });
  k.push(rest(t + 0.55, { ...table, ...HANDS_T, T: -62, nk: 20 }), rest(t + 1.1, { ...table, ...HANDS_T }, { label: 'Reposer les épaules' }), rest(t + 1.4, { ...table, ...HANDS_T }));
  return { keys: k, thumb: 1.7 };
};

// toucher les talons : inclinaison latérale, bras tendus le long du corps
const talons = () => {
  const up = d => ({ T: -72, spb: 28 * d, nk: 10, ar: 90, fa: 90, sha: 8 });
  const k = [rest(0, { ar: 90, fa: 90 }, { label: 'Allongé, genoux fléchis, bras le long du corps' })];
  let t = 0.3;
  [1, -1, 1, -1].forEach((d, i) => {
    t += 0.5; k.push(rest(t, up(d), i < 2 ? { label: d > 0 ? 'Toucher le talon droit avec la main droite' : 'Puis le talon gauche avec la main gauche' } : undefined));
    t += 0.5; k.push(rest(t, up(d)));
    t += 0.4; k.push(rest(t, up(0)));
  });
  k.push(rest(t + 0.5, { ar: 90, fa: 90 }));
  return { keys: k, thumb: 0.8 };
};

// relevé de jambes : jambes tendues, haut → vertical → bas sans toucher le sol
const LL_DN = { lean: -92, T: -90, th: 98, sn: 98, an: 20, ff: 0, hf: 1, nk: 5, ar: 90, fa: 90, sha: 10 };
const LL_UP = { lean: -100, T: -90, th: 180, sn: 180, an: 20, ff: 0, hf: 1, nk: 5, ar: 90, fa: 90, sha: 10 };
const releveJambes = () => {
  const k = [J(0, LL_DN, { label: 'Allongé, jambes tendues, mains à plat le long du corps' })];
  let t = 0.3;
  for (let i = 0; i < 2; i++) {
    k.push(J(t, LL_DN), J(t + 1.1, LL_UP, i === 0 ? { label: 'Monter les jambes à la verticale' } : undefined), J(t + 1.4, LL_UP), J(t + 2.5, LL_DN, i === 0 ? { label: 'Redescendre sans toucher le sol' } : undefined));
    t += 2.6;
  }
  k.push(J(t + 0.3, LL_DN));
  return { keys: k, thumb: 1.5 };
};

// dead bug : bras vers le plafond, hanches et genoux à 90°
const DB = { lean: -90, T: -90, th: 180, sn: 90, an: 0, ff: 0, hf: 0, nk: 8, ar: 180, fa: 180, sha: 8 };
const deadBug = () => {
  const mv = R => { const Lg = R === 'R' ? 'L' : 'R'; return { ['ar' + R]: 262, ['fa' + R]: 262, ['th' + Lg]: 104, ['sn' + Lg]: 104, ['an' + Lg]: 20 }; };
  const k = [J(0, DB, { label: 'Sur le dos, bras au plafond, hanches et genoux à 90°' })];
  let t = 0.4;
  ['R', 'L', 'R', 'L'].forEach((R, i) => {
    k.push(J(t, DB), J(t + 0.65, { ...DB, ...mv(R) }, i < 2 ? { label: 'Un bras derrière la tête, la jambe opposée tendue près du sol' } : undefined), J(t + 0.8, { ...DB, ...mv(R) }), J(t + 1.4, DB, i < 2 ? { label: 'Revenir, puis l’autre côté' } : undefined));
    t += 1.4;
  });
  k.push(J(t + 0.3, DB));
  return { keys: k, thumb: 1.2 };
};

// bird dog : quatre pattes, bras devant + jambe opposée derrière
const BD = { T: 80, lean: 80, th: 0, sn: -90, an: 80, ff: 0, ar: 0, fa: 0, hf: 1, nk: -5, sha: 8 };
const birdDog = () => {
  // a = amplitude (0 = quatre pattes, 1 = bras devant et jambe opposée derrière) : le membre décolle et se repose doucement
  const mv = (R, a) => { const Lg = R === 'R' ? 'L' : 'R'; return { ['ar' + R]: 100 * a, ['fa' + R]: 100 * a, ['h' + R]: a < 0.3 ? 1 : 0, ['th' + Lg]: -100 * a, ['sn' + Lg]: -90 - 10 * a, ['an' + Lg]: 80 - 50 * a }; };
  const k = [J(0, BD, { label: 'À quatre pattes, mains sous les épaules, genoux sous les hanches', slide: true })];
  let t = 0.3;
  ['R', 'L'].forEach((R, i) => {
    k.push(J(t, BD), J(t + 0.55, { ...BD, ...mv(R, 0.12) }), J(t + 1.05, { ...BD, ...mv(R, 1) }, { label: 'Un bras devant, la jambe opposée derrière, à l’horizontale' }), J(t + 2.0, { ...BD, ...mv(R, 1) }), J(t + 2.5, { ...BD, ...mv(R, 0.12) }), J(t + 3.05, BD, { label: i ? 'Revenir à quatre pattes' : 'Revenir, puis l’autre côté' }));
    t += 3.05;
  });
  k.push(J(t + 0.2, BD));
  return { keys: k, thumb: 1.2 };
};

// superman : sur le ventre, décoller bras, poitrine et jambes de quelques cm
const SU = { T: 90, lean: 90, th: -90, sn: -90, an: 10, ff: 0, ar: 92, fa: 92, hf: 1, nk: 0, sha: 8 };
const SU_UP = { T: 82, lean: 90, th: -97, sn: -97, an: 30, ff: 0, ar: 106, fa: 106, hf: 0, nk: -8 };
const superman = () => {
  const k = [J(0, SU, { label: 'Sur le ventre, bras tendus devant' })];
  let t = 0.3;
  for (let i = 0; i < 2; i++) {
    k.push(J(t, SU), J(t + 0.7, { ...SU, ...SU_UP }, i === 0 ? { label: 'Décoller bras, poitrine et jambes de quelques centimètres' } : undefined), J(t + 2.3, { ...SU, ...SU_UP }, i === 0 ? { label: 'Tenir 2 secondes' } : undefined), J(t + 3.0, SU, i === 0 ? { label: 'Reposer' } : undefined));
    t += 3.0;
  }
  k.push(J(t + 0.3, SU));
  return { keys: k, thumb: 1.5 };
};

export const DEFS = {
  'crunch': crunch,
  'crunch-oblique': crunchOblique,
  'crunch-bicyclette': bicyclette,
  'toucher-talons': talons,
  'releve-jambes': releveJambes,
  'dead-bug': deadBug,
  'bird-dog': birdDog,
  'superman': superman,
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
  'box-jump': boxJump,
  'high-jump': highJump,
  'planche': () => planche(false),
  'planche-genoux': () => planche(true),
  'gainage-dynamique': gainageDyn,
  'russian-twist': () => russianTwist(true),
  'russian-twist-pieds-sol': () => russianTwist(false),
};
