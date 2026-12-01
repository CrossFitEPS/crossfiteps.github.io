// Animations de l'axe street (voir CLAUDE.md : « Écrire une animation »).
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';

const D = 180 / Math.PI;
const UA = 0.27, FA = 0.24; // bras, avant-bras (m)
const LC = 1.43;            // longueur épaule → pointe des pieds, corps tendu (m)
const LK = 0.86;            // longueur épaule → genoux (pompe sur les genoux)

/** Angles (vus de profil) du bras pour aller de l'épaule au poignet : (dx vers l'avant, dy vers le haut), coude vers l'arrière / le haut. */
function bras(dx, dy, coude = 1) {
  const d = Math.min(Math.hypot(dx, dy), UA + FA - 0.003);
  const phi = Math.atan2(dx, -dy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (UA * UA + d * d - FA * FA) / (2 * UA * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (FA * FA + d * d - UA * UA) / (2 * FA * d)))) * D;
  return { ar: phi - coude * beta, fa: phi + coude * gam };
}

// ---------------------------------------------------------------- pompes
/**
 * Position de pompe (corps tendu, tête plus haute que les pieds) : le corps fait l'angle a (°) avec l'horizontale.
 * aTop = angle en haut (pour placer les mains sous les épaules), ft / hw = hauteur des pieds / des poignets (m).
 * L = longueur épaule → appui (pieds ou genoux).
 */
function pompePose(a, aTop, { ft = 0, hw = 0.03, L = LC, ...o } = {}) {
  const dx = L * Math.cos(aTop / D) - L * Math.cos(a / D);
  const dy = hw - (ft + L * Math.sin(a / D));
  return {
    lean: 90 - a, T: 90 - a, th: a - 90, sn: a - 90, ...bras(dx, dy), sha: 10, wr: 85, hf: 1, ff: 0, an: 42 + a, nk: -8, ...o,
  };
}
/** Angle du corps bras tendus : épaule à (hw + 0,5 m). */
const angleHaut = (ft, hw, L = LC) => Math.asin((hw + 0.5 - ft) / L) * D;

/** 2 répétitions haut ↔ bas, départ et arrivée en haut. */
function deuxFois(haut, bas, { depart, descente, montee, arrivee, plant = HANDS, d = 0.85, t0 = 0.4 }) {
  const keys = [KW(0, haut, { label: depart, plant }), KW(t0, haut)];
  let t = t0;
  for (let i = 0; i < 2; i++) {
    t += d; keys.push(KW(t, bas, i === 0 ? { label: descente } : {}));
    t += d; keys.push(KW(t, haut, i === 0 ? { label: montee } : { label: arrivee }));
  }
  keys.push(KW(t + 0.4, haut));
  return keys;
}

// Banc : posé sur le sol, mais « décoratif » (le moteur place le corps par le sol seulement ; les mains / pieds qui s'y posent sont fixés
// à leur hauteur avec plant + pinAir, voir la note de fin de fichier).
const banc = (x0, x1, h = 0.4, solide = false) => ({ k: 'box', x0, x1, z0: -0.3, z1: 0.3, h, color: '#b45309', ...(solide ? {} : { solid: false, deco: true }) });

/** Pompe générique : hauteur des mains hm, des pieds fp, angle du corps en bas ab. */
function pompe({ hm = 0, fp = 0, ab = 3, props, textes }) {
  const hw = hm + 0.03, aT = angleHaut(fp, hw);
  const air = fp > 0 ? ALL4 : hm > 0 ? HANDS : [];
  return {
    props, pinAir: air,
    keys: deuxFois(pompePose(aT, aT, { ft: fp, hw }), pompePose(ab, aT, { ft: fp, hw }), { ...textes, plant: fp > 0 ? ALL4 : HANDS }),
    thumb: 1.3,
  };
}
const TX = {
  depart: 'Planche : bras tendus, corps aligné',
  descente: 'La poitrine touche le sol, coudes vers l’arrière',
  montee: 'Repousser jusqu’à avoir les bras tendus',
  arrivee: 'On finit bras tendus',
};

// Pompe sur les genoux : cuisses dans le prolongement du buste, tibias relevés derrière.
const genouxPose = (a, aT, o = {}) => pompePose(a, aT, { ft: 0.05, L: LK, sn: -105, an: 35, ...o });


// ---------------------------------------------------------------- body rows (sous une table solide)
// Élève sur le dos, tête vers -x, jambes vers +x ; les mains saisissent le bord (côté +x) du plateau, bras tendus au départ.
const LR = 1.35;   // longueur talon → épaule, corps tendu (m)
const TABLE_H = 0.75, MAIN_H = 0.03; // plateau ; poignet au-dessus du plateau

/** Épaule (x, y) quand le corps fait l'angle a avec l'horizontale : par défaut corps tendu, talons à hauteur fh (x = 0 au talon). */
const epauleDroit = fh => a => [-LR * Math.cos(a / D), fh + LR * Math.sin(a / D)];
/** Idem genoux fléchis, pieds à plat (cheville à 8 cm, tibias verticaux, épaule - genou en ligne droite). */
const epauleFlechi = a => [-0.83 * Math.cos(a / D), 0.48 + 0.83 * Math.sin(a / D)];
/** Angle (°) pour lequel l'épaule est à la hauteur y. */
function angleHauteur(sh, y) {
  let best = 0, e = 9;
  for (let a = -40; a <= 45; a += 0.1) { const d = Math.abs(sh(a)[1] - y); if (d < e) { e = d; best = a; } }
  return best;
}

/** Corps incliné de a degrés (tête plus haute que les pieds si a > 0) ; mains au bord de la table (hauteur hw), 20 cm devant l'épaule au départ. */
function rowPose(a, aH, { sh = epauleDroit(0.03), hw = TABLE_H + MAIN_H, dxH = 0.2, coude = 1, ...o } = {}) {
  const [xs, ys] = sh(a), [xh] = sh(aH);
  const dx = (xh + dxH) - xs;
  const dy = hw - ys;
  return { lean: a - 90, T: a - 90, th: 90 - a, sn: 90 - a, ...bras(dx, dy, coude), sha: 10, hf: 0, wr: 105, ff: 0, an: 0, nk: 0, ...o };
}

/** Table : plateau + 4 pieds fins, décoratifs ; xr = bord du plateau saisi par les mains (côté +x), le plateau s'étend vers -x. */
function table(xr, h = TABLE_H) {
  const x0 = xr - 0.7, e = 0.04, p = { solid: false, deco: true };
  const pied = (x, z) => ({ k: 'box', x0: x, x1: x + e, z0: z, z1: z + e, h: h - 0.04, color: '#a16207', ...p });
  return [
    { k: 'box', x0, x1: xr, z0: -0.6, z1: 0.6, y0: h - 0.04, h: 0.04, color: '#a16207', ...p },
    pied(x0, -0.6), pied(x0, 0.56), pied(xr - e, -0.6), pied(xr - e, 0.56),
  ];
}

function bodyRow({ texte, xr = -0.22, sh = epauleDroit(0.03), props = [], dxH = 0.2, extra = {}, ytop = 0.6 }) {
  const aH = angleHauteur(sh, TABLE_H + MAIN_H - Math.sqrt(0.25 - dxH * dxH));
  const aTop = angleHauteur(sh, ytop);
  const bas = rowPose(aH, aH, { sh, dxH, ...extra });
  const haut = rowPose(aTop, aH, { sh, dxH, ...extra });
  const keys = [KW(0, bas, { label: texte, plant: HANDS }), KW(0.4, bas)];
  let t = 0.4;
  for (let i = 0; i < 2; i++) {
    t += 0.9; keys.push(KW(t, haut, i === 0 ? { label: 'Tirer : la poitrine touche la table, coudes vers l’arrière' } : {}));
    t += 0.9; keys.push(KW(t, bas, i === 0 ? { label: 'Redescendre, bras tendus' } : { label: 'On finit bras tendus' }));
  }
  keys.push(KW(t + 0.4, bas));
  return { keys, props: [...table(xr), ...props], pinAir: HANDS, thumb: 1.3 };
}

// ---------------------------------------------------------------- dips (mains sur un banc derrière soi)
/** Jambes : angles (vus de profil) de la cuisse et du tibia pour aller de la hanche (hx, hy) à la cheville (fx, fy), genou vers l'avant. */
function jambes(hx, hy, fx, fy) {
  const T1 = 0.41, T2 = 0.4;
  const d = Math.min(Math.hypot(fx - hx, fy - hy), T1 + T2 - 0.002);
  const phi = Math.atan2(fx - hx, hy - fy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (T1 * T1 + d * d - T2 * T2) / (2 * T1 * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (T2 * T2 + d * d - T1 * T1) / (2 * T2 * d)))) * D;
  return { th: phi + beta, sn: phi - gam };
}
const BANC_H = 0.42;

/** Pose de dips : hanche (hx, hy), cheville (fx, fy), poignets en (wx, BANC_H + 0,03) ; buste presque vertical (penché de tb degrés). */
function dipsPose(hx, hy, fx, fy, wx, o = {}) {
  const tb = 4;
  const sx = hx + 0.42 * Math.sin(tb / D), sy = hy + 0.43;
  return { lean: tb, T: tb, ...jambes(hx, hy, fx, fy), ...bras(wx - sx, BANC_H + 0.03 - sy), sha: 10, hf: 1, wr: 90, ff: 1, an: 0, nk: 0, ...o };
}

/** Dips : 2 répétitions ; talons / pieds en (fx, fy), hanches en haut (hy0) puis en bas (hy1), banc arrière (x1 = bord avant). */
function dips({ fx = 0, fy = 0.08, hx0 = -0.73, hy0 = 0.44, hx1 = -0.8, hy1 = 0.19, wx = -0.98, props = [], pinAir = HANDS, extra = {}, texte }) {
  const haut = dipsPose(hx0, hy0, fx, fy, wx, extra), bas = dipsPose(hx1, hy1, fx, fy, wx, extra);
  const keys = [KW(0, haut, { label: texte, plant: HANDS }), KW(0.4, haut)];
  let t = 0.4;
  for (let i = 0; i < 2; i++) {
    t += 0.9; keys.push(KW(t, bas, i === 0 ? { label: 'Descendre : l’épaule passe sous le coude, les fesses frôlent le banc' } : {}));
    t += 0.9; keys.push(KW(t, haut, i === 0 ? { label: 'Remonter jusqu’à avoir les bras tendus' } : { label: 'On finit bras tendus' }));
  }
  keys.push(KW(t + 0.4, haut));
  return { keys, props, pinAir, thumb: 1.3 };
}

export const DEFS = {
  pompe: () => pompe({ textes: TX }),

  'pompe-mains-banc': () => pompe({
    hm: 0.4, ab: 18, props: [banc(0.0, 1.0)],
    textes: { ...TX, descente: 'La poitrine touche le banc, coudes vers l’arrière', depart: 'Mains sur le banc, bras tendus, corps aligné' },
  }),

  'pompe-genoux': () => {
    const aT = angleHaut(0.05, 0.03, LK);
    return {
      keys: deuxFois(genouxPose(aT, aT), genouxPose(6, aT), { ...TX, depart: 'À genoux, bras tendus, corps aligné épaules - genoux' }),
      thumb: 1.3,
    };
  },

  'pompe-pieds-banc': () => pompe({
    fp: 0.4, ab: -8, props: [banc(-1.35, -0.7, 0.31)],
    textes: { ...TX, depart: 'Pieds sur le banc, bras tendus, corps aligné' },
  }),

  // Pompe claquée : les mains décollent, claquent devant la poitrine, se reposent ; on amortit en fléchissant les bras.
  'pompe-claquee': () => {
    const aT = angleHaut(0, 0.03);
    const haut = pompePose(aT, aT);
    const bas = pompePose(3, aT);
    const coussin = pompePose(9, aT);
    const poussee = pompePose(aT + 4, aT, { hf: 0.3 });
    const air = pompePose(aT + 9, aT, { ...bras(0.2, -0.3), sha: -22, hf: 0, wr: 0, nk: -14 });
    const pose = pompePose(aT + 1, aT);
    const keys = [KW(0, haut, { label: 'Planche : bras tendus, corps aligné', plant: HANDS }), KW(0.4, haut),
      KW(1.0, bas, { label: 'La poitrine touche le sol, coudes vers l’arrière' }),
      KW(1.22, poussee, { label: 'Pousser très fort : les mains décollent', plant: [] }),
      KW(1.45, air, { label: 'Claquer des mains devant la poitrine' }),
      KW(1.72, pose, { label: 'Reposer les mains, bras presque tendus', plant: HANDS }),
      KW(2.05, coussin, { label: 'Amortir en fléchissant les bras' }),
      KW(2.27, poussee, { plant: [] }),
      KW(2.5, air),
      KW(2.77, pose, { plant: HANDS }),
      KW(3.1, coussin),
      KW(3.6, haut, { label: 'On finit bras tendus' }),
      KW(4.0, haut)];
    return { keys, thumb: 1.5 };
  },

  'body-row': () => bodyRow({ texte: 'Sous une table solide : corps tendu, talons au sol, bras tendus' }),

  // Genoux fléchis, pieds à plat : l'épaule et le genou restent alignés (buste - cuisses en ligne droite).
  'body-row-flechi': () => bodyRow({
    texte: 'Sous une table solide : genoux fléchis, pieds à plat, bras tendus', sh: epauleFlechi, ytop: 0.6,
    extra: { sn: 0, an: 0, ff: 1 },
  }),

  // Talons sur un banc : le corps est horizontal (plus difficile).
  'body-row-pieds-banc': () => bodyRow({
    texte: 'Sous une table solide : talons sur un banc, corps horizontal, bras tendus', sh: epauleDroit(0.43),
    props: [banc(0.62, 1.12, 0.4, true)],
  }),

  dips: () => dips({ props: [banc(-1.09, -0.19, BANC_H)], texte: 'Dos au banc, mains sur le bord, jambes tendues, bras tendus' }),

  // Genoux fléchis, pieds à plat près du banc.
  'dips-flechi': () => dips({
    fx: -0.35, props: [banc(-1.09, -0.19, BANC_H)], texte: 'Dos au banc, mains sur le bord, genoux fléchis, pieds à plat',
  }),

  // Talons sur un deuxième banc devant : jambes à l'horizontale.
  'dips-pieds-banc': () => dips({
    fx: 0.02, fy: BANC_H + 0.07, hy1: 0.24, extra: { ff: 0, an: 0 },
    props: [banc(-1.09, -0.19, BANC_H), banc(0.4, 0.95, BANC_H, true)], texte: 'Dos au banc, mains sur le bord, talons sur un deuxième banc',
  }),
};
