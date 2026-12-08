// Animations de l'axe street (voir CLAUDE.md : « Écrire une animation »).
import { K, KW as KW0, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4 } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

/** KW, mais l'épaule est donnée sans repli à -90° : un bras qui part loin derrière (dips) ne fait plus un tour complet entre deux images. */
const KW = (t, p, o = {}) => KW0(t, p.ar === undefined ? p : { ...p, ar: undefined, fa: undefined, sh: [p.ar + (p.T ?? 0), p.sha ?? 6, 0], el: p.fa - p.ar }, o);

const D = 180 / Math.PI;
const UA = 0.27, FA = 0.24; // bras, avant-bras (m)

/** Angles (vus de profil) du bras pour aller de l'épaule au poignet : (dx vers l'avant, dy vers le haut), coude vers l'arrière / le haut. */
function bras(dx, dy, coude = 1) {
  const d = Math.min(Math.hypot(dx, dy), UA + FA - 0.003);
  const phi = Math.atan2(dx, -dy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (UA * UA + d * d - FA * FA) / (2 * UA * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (FA * FA + d * d - UA * UA) / (2 * FA * d)))) * D;
  return { ar: phi - coude * beta, fa: phi + coude * gam };
}

// ---------------------------------------------------------------- pompes
/** Positions (m) des points du squelette pour une pose donnée en angles de profil, racine en (0, 1, 0) : sert à placer les mains avec exactitude. */
const mesure = p => fk({ ...REST, ...KW(0, p).c }, [0, 1, 0], {}).P;
/**
 * Position de pompe (corps tendu, tête plus haute que les pieds) : le corps fait l'angle a (°) avec l'horizontale.
 * aTop = angle en haut (les mains sont alors sous les épaules), ft / hw = hauteur de l'appui (pointe des pieds ou genou : ref) / des poignets (m).
 * Les bras sont calculés sur les positions réelles de l'épaule et de l'appui (squelette), pas sur une longueur approchée.
 */
const pompeBase = (ang, o = {}) => ({ lean: 90 - ang, T: 90 - ang, th: ang - 90, sn: ang - 90, sha: 0, wr: 85, hf: 1, ff: 0, an: 42 + ang, nk: -8, ...o });
/** Cible du poignet (dx vers l'avant, dy vers le haut, depuis l'épaule) quand le corps fait l'angle a, mains posées là où elles étaient à l'angle aTop. */
function pompeCible(a, aTop, { ft = 0.016, hw = 0.042, ref = 'toR', ...o } = {}) {
  const rel = ang => { const P = mesure(pompeBase(ang, o)); return [P.shR[0] - P[ref][0], P.shR[1] - P[ref][1]]; };
  const [sx0] = rel(aTop), [sx, sy] = rel(a);
  return [sx0 - sx, hw - ft - sy];
}
function pompePose(a, aTop, { ft = 0.016, hw = 0.042, ref = 'toR', ...o } = {}) {
  return { ...pompeBase(a, o), ...bras(...pompeCible(a, aTop, { ft, hw, ref, ...o })), ...o };
}
/** Angle du corps bras presque tendus : épaule à (hw + 0.505 m). */
function angleHaut(ft, hw, ref = 'toR', o = {}) {
  let lo = 0, hi = 85;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const P = mesure({ lean: 90 - m, T: 90 - m, th: m - 90, sn: m - 90, sha: 0, wr: 85, hf: 1, ff: 0, an: 42 + m, nk: -8, ...o });
    if (P.shR[1] - P[ref][1] + ft < hw + 0.505) lo = m; else hi = m;
  }
  return lo;
}

/**
 * 2 répétitions haut ↔ bas, départ et arrivée en haut. posAt(u) = pose pour u = 0 (haut) … 1 (bas).
 * Le mouvement est échantillonné toutes les ~0,14 s : les angles étant interpolés un par un entre deux images clés, une seule clé au milieu
 * donnerait des poses intermédiaires fausses (pieds qui décollent, coudes qui sautent).
 */
const facile = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
function deuxFois(posAt, { depart, descente, montee, arrivee, plant = HANDS, d = 0.85, t0 = 0.4, n = 6 }) {
  const keys = [KW(0, posAt(0), { label: depart, plant }), KW(t0, posAt(0))];
  let t = t0;
  for (let i = 0; i < 2; i++) {
    for (const sens of [1, -1]) {
      const label = sens === 1 ? (i === 0 ? descente : undefined) : (i === 0 ? montee : arrivee);
      for (let k = 1; k <= n; k++) {
        const u = facile(k / n);
        keys.push(KW(t + d * k / n, posAt(sens === 1 ? u : 1 - u), k === n && label ? { label } : {}));
      }
      t += d;
    }
  }
  keys.push(KW(t + 0.4, posAt(0)));
  return keys;
}

// Banc : posé sur le sol, mais « décoratif » (le moteur place le corps par le sol seulement ; les mains / pieds qui s'y posent sont fixés
// à leur hauteur avec plant + pinAir, voir la note de fin de fichier).
const banc = (x0, x1, h = 0.4, solide = false) => ({ k: 'box', x0, x1, z0: -0.3, z1: 0.3, h, color: '#b45309', ...(solide ? {} : { solid: false, deco: true }) });

/** Pompe générique : hauteur des mains hm, des pieds fp, angle du corps en bas ab. */
function pompe({ hm = 0, fp = 0.016, ab = 4, props, textes }) {
  const hw = hm + 0.042, aT = angleHaut(fp, hw);
  const air = hm > 0 ? HANDS : [];
  return {
    props, pinAir: air,
    keys: deuxFois(u => pompePose(aT + (ab - aT) * u, aT, { ft: fp, hw }), { ...textes, plant: fp > 0.05 ? ALL4 : HANDS }),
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
const GENOUX = { ft: 0.05, ref: 'knR', sn: -105, an: 35 };
const genouxPose = (a, aT, o = {}) => pompePose(a, aT, { ...GENOUX, ...o });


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

function bodyRow({ texte, xr = -0.22, sh = epauleDroit(0.03), props = [], dxH = 0.2, extra = {}, ytop = 0.55, nkTop = -25 }) {
  const aH = angleHauteur(sh, TABLE_H + MAIN_H - Math.sqrt(0.25 - dxH * dxH));
  const aTop = angleHauteur(sh, ytop);
  const keys = deuxFois(u => rowPose(aH + (aTop - aH) * u, aH, { sh, dxH, ...extra, nk: nkTop * u }), {
    depart: texte, descente: 'Tirer : la poitrine touche la table, coudes vers l’arrière', montee: 'Redescendre, bras tendus', arrivee: 'On finit bras tendus', d: 0.9,
  });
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
function dips({ fx = 0, fy = 0.08, hx0 = -0.72, hy0 = 0.44, hx1 = -0.77, hy1 = 0.31, wx = -0.98, props = [], pinAir = HANDS, extra = {}, texte }) {
  const keys = deuxFois(u => dipsPose(hx0 + (hx1 - hx0) * u, hy0 + (hy1 - hy0) * u, fx, fy, wx, extra), {
    depart: texte, descente: 'Descendre : l’épaule passe sous le coude, les fesses frôlent le banc', montee: 'Remonter jusqu’à avoir les bras tendus', arrivee: 'On finit bras tendus', d: 0.9,
  });
  return { keys, props, pinAir, thumb: 1.3 };
}

// ---------------------------------------------------------------- pike push-up (corps en V à l'envers)
/**
 * Pose de pike : épaule en S, pointe des pieds en A (m, dans le plan, x vers l'avant), poignets en (0, 0,03).
 * Buste et jambes droits ; l'angle du buste T et celui des jambes th sont CALCULÉS sur le vrai squelette (mesure)
 * pour que l'épaule et la cheville tombent exactement là où on les veut (sinon le corps se pose de travers et glisse).
 */
function pikePose(S, A, o = {}) {
  const base = (T, th) => ({ lean: T, T, th, sn: th, ar: 0, fa: 0, sha: 0, hf: 1, wr: 80, ff: 0, an: 45, nk: -10, ...o });
  const ecart = (T, th) => { const P = mesure(base(T, th)); return [P.shR[0] - P.toR[0] - (S[0] - A[0]), P.shR[1] - P.toR[1] - (S[1] - A[1])]; };
  let T = 130, th = -40;
  for (let i = 0; i < 30; i++) {
    const e = ecart(T, th), h = 0.01;
    const eT = ecart(T + h, th), eh = ecart(T, th + h);
    const j = [[(eT[0] - e[0]) / h, (eh[0] - e[0]) / h], [(eT[1] - e[1]) / h, (eh[1] - e[1]) / h]];
    const det = j[0][0] * j[1][1] - j[0][1] * j[1][0];
    if (Math.abs(det) < 1e-9) break;
    T -= (j[1][1] * e[0] - j[0][1] * e[1]) / det;
    th -= (-j[1][0] * e[0] + j[0][0] * e[1]) / det;
  }
  const P = mesure(base(T, th));
  const sh = [P.shR[0] - P.toR[0] + A[0], P.shR[1] - P.toR[1] + A[1]];
  return { ...base(T, th), ...bras(0 - sh[0], 0.042 - sh[1]) };
}
function pike({ ay = 0.016, props, texte }) {
  const A = [-0.8, ay];
  const keys = deuxFois(u => pikePose([0.08 * u, 0.53 - 0.23 * u], A, { nk: -10 + 25 * u }), {
    depart: texte, descente: 'Plier les bras : la tête frôle le sol devant les mains', montee: 'Repousser jusqu’à avoir les bras tendus', arrivee: 'On finit bras tendus', d: 0.9, plant: ALL4,
  });
  return { keys, props, pinAir: FEET, thumb: 1.3 }; // pieds sur la pointe : la cheville garde sa hauteur
}

// ---------------------------------------------------------------- gainage : planche latérale, hollow body
/** Planche latérale : yaw 90 = ventre tourné vers le côté (-z), appui sur l'avant-bras droit, main gauche sur la hanche, pieds l'un sur l'autre. */
const lateralePose = (a, o = {}) => ({
  yaw: 90, lean: 90 - a, T: 90 - a, th: a - 90, sn: a - 90, hpa: 0,
  shR: [0, 90 - a, 0], elR: 90, wrR: 0, hR: 1, shL: [0, 35, 0], elL: 115, nk: 0, ff: 0.5, an: 10, ...o,
});
/** Hollow body : sur le dos, lombaires collées au sol ; sp = épaules décollées (°), jambes levées de lj degrés. */
const hollowPose = (o = {}) => ({ lean: -90, yaw: 0, ...o });

// ---------------------------------------------------------------- grimper à la corde
// La corde est une boîte fine « souple » (deco, elle passe entre les jambes). lift = hauteur du bassin (le corps quitte le sol),
// retour = la descente rejoue la montée à l'envers (on redescend comme on est monté, sans glisser).
const Y0 = 0.94; // bassin debout
const corde = () => ({ k: 'box', at: 0, ref: 'root', dx: 0.12, x0: -0.016, x1: 0.016, z0: -0.016, z1: 0.016, h: 3.7, color: '#c8a165', solid: false, deco: true, souple: true });
const BRAS_HAUT = { ar: 160, fa: 160, sha: -12, wr: 0, hf: 0 };
const BRAS_PLIES = { ar: 150, fa: 175, sha: 35 };
const PEND = { lean: 0, T: -8, th: -4, sn: -4, an: 40, ff: 0, nk: -6 };
const PINCE = { lean: 0, T: -12, th: 55, sn: -22, an: 15, ff: 0, nk: -6 };

function cordePieds() {
  const keys = [KW(0, { ...ST, T: -8, ...BRAS_HAUT, nk: -6 }, { label: 'Debout sous la corde, mains en haut, l’une au-dessus de l’autre', plant: HANDS }), KW(0.4, { ...ST, T: -8, ...BRAS_HAUT, nk: -6 })];
  const lift = [[0, 0], [0.4, Y0], [0.75, Y0 + 0.1]]; // les pieds quittent le sol avant d'avancer (pas de glissement)
  let t = 0.4, y = Y0 + 0.1;
  for (let i = 0; i < 2; i++) {
    const first = i === 0;
    keys.push(KW(t + 0.6, { ...PINCE, ...BRAS_HAUT }, first ? { label: 'Se suspendre, monter les genoux' } : {}));
    keys.push(KW(t + 0.75, { ...PINCE, ...BRAS_HAUT }, { plant: [...HANDS, ...FEET], ...(first ? { label: 'Pincer la corde entre les pieds (un pied sur l’autre)' } : {}) }));
    lift.push([t + 0.75, y]);
    y += 0.36;
    keys.push(KW(t + 1.55, { ...PEND, ...BRAS_PLIES }, first ? { label: 'Pousser sur les jambes et tirer avec les bras' } : {}));
    lift.push([t + 1.55, y]);
    keys.push(KW(t + 1.65, { ...PEND, ...BRAS_PLIES }, { plant: ['handL', ...FEET], ...(first ? { label: 'Monter une main, puis l’autre' } : {}) }));
    keys.push(KW(t + 2.0, { ...PEND, ...BRAS_PLIES, arR: 160, faR: 160, shaR: -12 }, { plant: [...HANDS, ...FEET] }));
    keys.push(KW(t + 2.1, { ...PEND, ...BRAS_PLIES, arR: 160, faR: 160, shaR: -12 }, { plant: ['handR', ...FEET] }));
    keys.push(KW(t + 2.45, { ...PEND, ...BRAS_HAUT }, { plant: [...HANDS, ...FEET] }));
    keys.push(KW(t + 2.55, { ...PEND, ...BRAS_HAUT }, { plant: HANDS }));
    lift.push([t + 2.55, y]);
    t += 2.55;
  }
  keys.push(KW(t + 0.5, { ...PEND, ...BRAS_HAUT }, { label: 'En haut : regarder la corde, rester gainé' }));
  lift.push([t + 0.5, y]);
  return { keys, lift, props: [corde()], pinAir: [...HANDS, ...FEET], retour: 'Redescendre de la même façon, main sous main, sans glisser', thumb: 3.2 };
}

function cordeBras() {
  const L = { ...PEND, th: 70, sn: 70, an: 30 }; // jambes tendues devant (équerre)
  const keys = [KW(0, { ...ST, T: -8, ...BRAS_HAUT, nk: -6 }, { label: 'Debout sous la corde, mains en haut', plant: HANDS }), KW(0.4, { ...ST, T: -8, ...BRAS_HAUT, nk: -6 })];
  const lift = [[0, 0], [0.4, Y0 + 0.05]];
  keys.push(KW(1.0, { ...L, ...BRAS_HAUT }, { label: 'Se suspendre, jambes devant (ou pendantes)' }));
  let t = 1.0, y = Y0 + 0.05;
  lift.push([t, y]);
  for (let i = 0; i < 3; i++) {
    const first = i === 0;
    y += 0.25;
    keys.push(KW(t + 0.6, { ...L, ...BRAS_PLIES, ar: 160, fa: 170, sha: 30 }, first ? { label: 'Tirer fort avec les bras' } : {}));
    lift.push([t + 0.6, y]);
    keys.push(KW(t + 0.7, { ...L, ...BRAS_PLIES, ar: 160, fa: 170, sha: 30 }, { plant: ['handL'], ...(first ? { label: 'Monter une main, puis l’autre' } : {}) }));
    keys.push(KW(t + 1.0, { ...L, ar: 160, fa: 170, sha: 30, arR: 160, faR: 160, shaR: -12 }, { plant: HANDS }));
    keys.push(KW(t + 1.1, { ...L, ar: 160, fa: 170, sha: 30, arR: 160, faR: 160, shaR: -12 }, { plant: ['handR'] }));
    keys.push(KW(t + 1.4, { ...L, ...BRAS_HAUT }, { plant: HANDS }));
    lift.push([t + 1.4, y]);
    t += 1.4;
  }
  keys.push(KW(t + 0.4, { ...L, ...BRAS_HAUT }));
  lift.push([t + 0.4, y]);
  return { keys, lift, props: [corde()], pinAir: HANDS, retour: 'Redescendre main sous main, sans glisser', thumb: 3 };
}

export const DEFS = {
  'corde-pieds': cordePieds,
  'corde-bras': cordeBras,
  pompe: () => pompe({ textes: TX }),

  'pompe-mains-banc': () => pompe({
    hm: 0.4, ab: 24, props: [banc(0.25, 0.72)],
    textes: { ...TX, descente: 'La poitrine touche le banc, coudes vers l’arrière', depart: 'Mains sur le banc, bras tendus, corps aligné' },
  }),

  'pompe-genoux': () => {
    const aT = angleHaut(0.05, 0.042, 'knR', { sn: -105, an: 35 });
    return {
      keys: deuxFois(u => genouxPose(aT + (6 - aT) * u, aT), { ...TX, depart: 'À genoux, bras tendus, corps aligné épaules - genoux' }),
      thumb: 1.3,
    };
  },

  'pompe-pieds-banc': () => pompe({
    fp: 0.327, ab: -8, props: [banc(-1.35, -0.7, 0.31, true)],
    textes: { ...TX, depart: 'Pieds sur le banc, bras tendus, corps aligné' },
  }),

  // Pompe claquée : les mains décollent, claquent devant la poitrine, se reposent ; on amortit en fléchissant les bras.
  // Le mouvement est décrit par quelques états (angle du corps, cible du poignet) et échantillonné toutes les ~0,1 s (poses toujours cohérentes).
  'pompe-claquee': () => {
    const aT = angleHaut(0.016, 0.042);
    const sol = (a, o = {}) => ({ a, o });
    const air = { a: aT + 9, tgt: [0.2, -0.3], o: { sha: -22, hf: 0, wr: 0, nk: -14 } };
    const poussee = { a: aT + 4, o: { hf: 0.3 } };
    const pose = sol(aT + 1), coussin = sol(9), haut = sol(aT), bas = sol(4);
    const E = [
      [0, haut, { label: 'Planche : bras tendus, corps aligné', plant: HANDS }], [0.4, haut], [1.0, bas, { label: 'La poitrine touche le sol, coudes vers l’arrière', doux: true }],
      [1.22, poussee, { label: 'Pousser très fort : les mains décollent', plant: [] }], [1.45, air, { label: 'Claquer des mains devant la poitrine' }],
      [1.72, pose, { label: 'Reposer les mains, bras presque tendus', plant: HANDS }], [2.05, coussin, { label: 'Amortir en fléchissant les bras' }],
      [2.27, poussee, { plant: [] }], [2.5, air], [2.77, pose, { plant: HANDS }], [3.1, coussin], [3.6, haut, { label: 'On finit bras tendus', doux: true }], [4.0, haut],
    ];
    const poseDe = (e, a) => ({ ...pompeBase(a, e.o), ...bras(...(e.tgt || pompeCible(a, aT))), ...e.o });
    const keys = [];
    E.forEach(([t, e, o], i) => {
      if (i) {
        const [t0, e0] = E[i - 1], n = Math.max(1, Math.round((t - t0) / 0.1));
        for (let k = 1; k < n; k++) {
          const x = o && o.doux ? facile(k / n) : k / n, a = e0.a + (e.a - e0.a) * x;
          const tg0 = e0.tgt || pompeCible(a, aT), tg1 = e.tgt || pompeCible(a, aT);
          const eo = {}; for (const key of new Set([...Object.keys(e0.o), ...Object.keys(e.o)])) eo[key] = (e0.o[key] ?? pompeBase(a)[key]) + ((e.o[key] ?? pompeBase(a)[key]) - (e0.o[key] ?? pompeBase(a)[key])) * x;
          keys.push(KW(t0 + (t - t0) * x, { ...pompeBase(a, eo), ...bras(tg0[0] + (tg1[0] - tg0[0]) * x, tg0[1] + (tg1[1] - tg0[1]) * x), ...eo }));
        }
      }
      const { doux, ...ko } = o || {};
      keys.push(KW(t, poseDe(e, e.a), ko));
    });
    return { keys, thumb: 1.5 };
  },

  'body-row': () => bodyRow({ texte: 'Sous une table solide : corps tendu, talons au sol, bras tendus' }),

  // Genoux fléchis, pieds à plat : l'épaule et le genou restent alignés (buste - cuisses en ligne droite).
  'body-row-flechi': () => bodyRow({
    texte: 'Sous une table solide : genoux fléchis, pieds à plat, bras tendus', sh: epauleFlechi,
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
    fx: 0.08, fy: BANC_H + 0.07, hx0: -0.73, hx1: -0.71, hy1: 0.31, extra: { ff: 0, an: 0 },
    props: [banc(-1.09, -0.19, BANC_H), banc(0.68, 1.2, BANC_H, true)], texte: 'Dos au banc, mains sur le bord, talons sur un deuxième banc',
  }),

  pike: () => pike({ texte: 'Corps en V à l’envers : fesses vers le plafond, bras tendus' }),

  // Pieds sur un banc bas derrière : les hanches sont plus hautes, plus de poids sur les épaules.
  'pike-pieds-banc': () => pike({ ay: 0.316, props: [banc(-1.0, -0.45, 0.3, true)], texte: 'Corps en V à l’envers, pieds sur un banc bas, bras tendus' }),

  // Planche latérale : on part sur les genoux (tibias au sol), on tend les jambes et on décolle le bassin.
  // L'angle du corps est calculé à chaque instant pour que l'avant-bras et les genoux / pieds restent au sol (pose rigide, pas de glissement).
  'planche-laterale': () => {
    // pendant le passage genoux → pieds, la jambe d'appui se lève (abduction) : le pied ne traîne pas au sol
    const pose = (a, u) => lateralePose(a, { sn: (a - 180) * (1 - u) + (a - 90) * u, an: 30 * (1 - u) + 10 * u, ff: 0.5 * u, hpaR: -40 * Math.sin(Math.PI * Math.pow(u, 0.6)), hpaL: -5 * u });
    const ecart = (a, u) => { // appuis du côté droit (genou, tibia, pied, hanche) moins coude : > 0 = le coude est le plus bas
      const P = mesure(pose(a, u)), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const bas = Math.min(P.knR[1] - 0.05, mid(P.knR, P.anR)[1] - 0.045, P.anR[1] - 0.042, P.heR[1] - 0.024, P.toR[1] - 0.016, P.hpR[1] - 0.08, mid(P.hpR, P.knR)[1] - 0.062);
      return bas - (P.elR[1] - 0.036) - 0.004;
    };
    const solve = u => { let lo = 0, hi = 45; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ecart(m, u) > 0) lo = m; else hi = m; } return lo; };
    const a0 = solve(0), a1 = solve(1), angle = u => a0 + (a1 - a0) * u;
    const seg = (t0, d, u0, u1, label, n = 8) => Array.from({ length: n }, (_, k) => {
      const u = u0 + (u1 - u0) * facile((k + 1) / n);
      return KW(t0 + d * (k + 1) / n, pose(angle(u), u), k === n - 1 && label ? { label } : {});
    });
    const genoux = pose(angle(0), 0);
    const keys = [KW(0, genoux, { label: 'Sur le côté, appui sur l’avant-bras (coude sous l’épaule) et sur les genoux', plant: ['handR'] }), KW(0.5, genoux),
      ...seg(0.5, 1.0, 0, 1, 'Tendre les jambes, pieds l’un sur l’autre, décoller le bassin : corps aligné'),
      KW(4.5, pose(angle(1), 1), { label: 'Tenir 3 secondes' }),
      ...seg(4.5, 1.0, 1, 0, 'Reposer les genoux au sol'), KW(6.0, genoux)];
    return { keys, thumb: 2.5 };
  },

  // Hollow body : sur le dos, bras tendus au-dessus de la tête, épaules et jambes décollées, bas du dos collé au sol (« banane »).
  'hollow-body': () => {
    const plat = hollowPose({ T: -90, th: 88, sn: 88, ar: -80, fa: -80, sha: 10, nk: 0, ff: 0, an: 10 });
    const banane = hollowPose({ T: -70, th: 103, sn: 103, ar: -101, fa: -101, sha: 10, nk: 15, ff: 0, an: 40 });
    const keys = [KW(0, plat, { label: 'Allongé sur le dos, bras tendus au-dessus de la tête' }), KW(0.5, plat),
      KW(1.4, banane, { label: 'Décoller épaules et jambes tendues, bas du dos collé au sol' }),
      KW(4.4, banane, { label: 'Tenir 3 secondes' }),
      KW(5.3, plat, { label: 'Reposer' }), KW(5.8, plat)];
    return { keys, thumb: 2.5 };
  },

  // Version facile : genoux fléchis au-dessus des hanches, bras le long du corps, épaules décollées.
  'hollow-groupe': () => {
    const plat = hollowPose({ T: -90, th: 88, sn: 88, ar: 82, fa: 82, sha: 8, nk: 0, ff: 0, an: 10 });
    const groupe = hollowPose({ T: -68, th: 175, sn: 85, ar: 88, fa: 88, sha: 8, nk: 18, ff: 0, an: 30 });
    const keys = [KW(0, plat, { label: 'Allongé sur le dos, bras le long du corps' }), KW(0.5, plat),
      KW(1.4, groupe, { label: 'Genoux fléchis au-dessus des hanches, décoller les épaules' }),
      KW(4.4, groupe, { label: 'Tenir 3 secondes' }),
      KW(5.3, plat, { label: 'Reposer' }), KW(5.8, plat)];
    return { keys, thumb: 2.5 };
  },
};

// Note sur le matériel : le moteur place le corps sur le « point le plus bas » ; un banc solide dont l'arête passe près d'un genou
// ou d'une hanche peut soulever le corps (distance à l'arête prise pour un appui). Les bancs où l'on pose les MAINS (pompe sur banc,
// dips) ou les pieds (pompe pieds sur banc) sont donc décoratifs (solid: false, deco: true) et ces appuis sont fixés avec plant + pinAir
// à la hauteur donnée par la pose. Les bancs sous les talons / orteils (body row, dips et pike pieds sur banc) restent solides.

