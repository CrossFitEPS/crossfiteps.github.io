// Famille des RENVERSEMENTS : placement du dos, trépied, ATR et ses variantes.
import { K, KW, chain, hold } from './pose.js';
import { ST, ST_UP, HANDS, FEET, ALL4, up, toLunge, lungeToATR, atrToLunge, finish } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

const SQUAT = { ...ST, lean: 22, T: 42, th: 82, sn: -32, ar: 55, fa: 60, ff: 1 };
const HANDS_DOWN = { ...ST, lean: 40, T: 78, th: 92, sn: -24, ar: 14, fa: 14, hf: 1, wr: 80, ff: 1, nk: -10 };
const TUCK_INV = { lean: 178, T: 180, th: -42, sn: -178, ar: 0, fa: 0, an: 45, ff: 0, hf: 1, wr: 88, nk: -26 };
const ATR = { lean: 180, T: 180, th: -180, sn: -180, ar: 0, fa: 0, an: 50, ff: 0, hf: 1, wr: 88, nk: -24 };

/** Accroupi → mains au sol → bassin au-dessus des épaules, corps groupé (placement du dos). */
const squatToTuck = () => [
  KW(0, SQUAT, { label: 'Départ accroupi' }),
  KW(0.5, HANDS_DOWN, { label: 'Mains à plat, écartement des épaules', plant: ALL4 }),
  KW(0.95, { lean: 110, T: 128, th: 40, sn: -100, ar: 2, fa: 2, an: 30, ff: 0.3, nk: -20 }, { plant: HANDS }),
  KW(1.4, TUCK_INV, { label: 'Monter le bassin au-dessus des épaules, dos droit, corps groupé' }),
];
const tuckToSquat = () => [
  KW(0, TUCK_INV),
  KW(0.5, { lean: 110, T: 128, th: 40, sn: -100, an: 20, ff: 0.3 }),
  KW(0.95, HANDS_DOWN, { plant: ALL4, label: 'Reposer les pieds' }),
  KW(1.4, { ...SQUAT, hf: 0, wr: 0 }, { plant: [] }),
];

export const placementDos = () => ({
  keys: chain(squatToTuck(), hold([KW(0, TUCK_INV)], 1.6, { label: 'Tenir 2 secondes' }), tuckToSquat()),
  thumb: 2.2,
});

export const trepied = () => ({
  keys: chain(
    [KW(0, SQUAT, { label: 'Départ accroupi' }),
      KW(0.5, { ...HANDS_DOWN, lean: 52, T: 96, ar: 40, fa: 40, nk: 20 }, { label: 'Mains et front au sol : un triangle', plant: HANDS }),
      KW(1.0, { lean: 120, T: 150, th: 40, sn: -110, ar: -95, fa: 0, an: 30, ff: 0.2, nk: 0 }, { plant: HANDS }),
      KW(1.5, { lean: 182, T: 182, th: -45, sn: -175, ar: -112, fa: 0, an: 45, ff: 0, nk: 0 }, { label: 'Monter les genoux groupés' }),
      KW(2.1, { lean: 182, T: 182, th: -180, sn: -180, ar: -112, fa: 0, an: 55, nk: 0 }, { label: 'Tendre les jambes : corps aligné' })],
    hold([KW(0, {})], 1.6, { label: 'Tenir 2 secondes' }),
    [KW(0, {}), KW(0.5, { lean: 182, T: 182, th: -45, sn: -175 }),
      KW(1.0, { lean: 120, T: 150, th: 40, sn: -110, ar: -95, fa: 0, an: 20, ff: 0.2 }),
      KW(1.5, { ...HANDS_DOWN, lean: 52, T: 96, ar: 40, fa: 40, nk: 20 }, { plant: ALL4, label: 'Redescendre groupé' }),
      KW(1.95, { ...SQUAT }, { plant: [] })],
  ),
  thumb: 2.6,
});

export const placementDosATR = ({ straight = false } = {}) => ({
  keys: chain(
    straight
      ? [KW(0, { ...ST, lean: 70, T: 100, th: 0, sn: 0, ar: 12, fa: 12, ff: 1, hf: 1, wr: 80 }, { label: 'Départ jambes tendues, mains au sol', plant: ALL4 }),
        KW(0.7, { lean: 110, T: 150, th: -20, sn: -20, hpa: 40, ar: 4, fa: 4, an: 40, ff: 0.2, nk: -18 }, { plant: HANDS, label: 'Monter le bassin, jambes tendues écartées' }),
        KW(1.4, { lean: 165, T: 178, th: -110, sn: -110, hpa: 45, ar: 0, fa: 0, an: 50, ff: 0, nk: -22 }, { label: 'Placement du dos : bras et dos alignés' }),
        KW(2.0, { ...ATR, hpa: 0 }, { label: 'Serrer les jambes à la verticale' })]
      : [...squatToTuck(), KW(2.0, { ...ATR }, { label: 'Tendre les jambes vers le haut : ATR' })],
    hold([KW(0, {})], 1.1, { label: 'Tenir' }),
    [KW(0, {}), KW(0.55, { ...TUCK_INV }, { label: 'Regrouper et redescendre' }), ...tuckToSquat().slice(1).map(k => ({ ...k, t: k.t + 0.55 }))],
  ),
  thumb: 2.4,
});

export const atrRevenir = ({ holdT = 0.25, label = 'Passer par l’ATR, bien gainé' } = {}) => ({
  keys: chain(toLunge(), lungeToATR(), hold([KW(0, ATR)], holdT, { label }), atrToLunge(), finish(0.45)),
  thumb: 1.75,
});
export const atrTenu = () => ({
  keys: chain(cles('Grande fente avant, regard vers les mains'), hold([KW(0, {})], 2.0, { label: 'Tenir 2 secondes immobile' }), clesDescente('Redescendre une jambe après l’autre', 'Finir en fente, bras en haut')),
  thumb: 1.75,
});

export const atrRoulade = ({ props } = {}) => ({
  keys: chain(
    toLunge(), lungeToATR(), hold([KW(0, ATR)], 0.35, { label: 'ATR aligné, jambes serrées' }),
    [KW(0, ATR),
      KW(0.35, { lean: 196, T: 200, th: -150, sn: -150, ar: 30, fa: 30, nk: 30, an: 50 }, { label: 'Déséquilibrer vers l’avant, rentrer la tête' }),
      KW(0.65, { lean: 210, T: 225, th: -120, sn: -150, ar: -62, fa: 38, nk: 50 }, { label: 'Plier les bras, poser la nuque' }),
      KW(1.0, { lean: 270, T: 300, th: 30, sn: -110, ar: 150, fa: 150, nk: 40, an: 30, hf: 0, wr: 0 }, { plant: [], label: 'Rouler dos rond' }),
      KW(1.35, { lean: 320, T: 360, th: 85, sn: -55, ar: 100, fa: 100, nk: 20, an: 0, ff: 0.6 }),
      KW(1.65, { lean: 342, T: 382, th: 78, sn: -32, ar: 120, fa: 120, nk: 0, ff: 1 }, { label: 'Se relever sans les mains' }),
      KW(2.15, { ...ST_UP, lean: 360, T: 360 }, { label: 'Finir debout, bras en haut' })],
  ),
  props, thumb: 1.7,
});

// ---------------------------------------------------------------- montée en ATR (fente → appui tendu renversé), poses calculées sur le squelette
// Les mains arrivent exactement sur le sol à l'endroit voulu, les pieds restent posés tant qu'ils portent : pas de glissement, pas de bras qui s'étire.
const DEG = 180 / Math.PI;
const mesure = p => fk({ ...REST, ...KW(0, p).c }, [0, 1, 0], {}).P;
const facile = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
/** Profil par morceaux : [[t, valeur], …] avec transitions douces. */
const profil = pts => t => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * facile((t - t0) / (t1 - t0)); }
  return pts[pts.length - 1][1];
};
/** Angles (vus de profil) du bras de longueur 0,27 + 0,24 m pour que le poignet soit en (dx, dy) depuis l'épaule. */
function brasVers(dx, dy, coude = 1) {
  const UA = 0.27, FA = 0.24;
  const d = Math.min(Math.hypot(dx, dy), UA + FA - 0.003), phi = Math.atan2(dx, -dy) * DEG;
  const cl = v => Math.max(-1, Math.min(1, v));
  return { ar: phi - coude * Math.acos(cl((UA * UA + d * d - FA * FA) / (2 * UA * d))) * DEG, fa: phi + coude * Math.acos(cl((FA * FA + d * d - UA * UA) / (2 * FA * d))) * DEG };
}
/** Jambes : angles de la cuisse et du tibia pour aller de la hanche (hx, hy) à la cheville (fx, fy), genou vers l'avant. */
function jambesVers(hx, hy, fx, fy) {
  const T1 = 0.41, T2 = 0.4, cl = v => Math.max(-1, Math.min(1, v));
  const d = Math.min(Math.hypot(fx - hx, fy - hy), T1 + T2 - 0.002), phi = Math.atan2(fx - hx, hy - fy) * DEG;
  return { th: phi + Math.acos(cl((T1 * T1 + d * d - T2 * T2) / (2 * T1 * d))) * DEG, sn: phi - Math.acos(cl((T2 * T2 + d * d - T1 * T1) / (2 * T2 * d))) * DEG };
}
const FENTE = jambesVers(0, 0.66, 0.33, 0.08); // jambe avant (gauche) : hanche à 66 cm, pied à plat 33 cm devant
const FENTE2 = jambesVers(0.1, 0.52, 0.33, 0.08); // fente creusée quand les mains vont au sol
const HW = 0.034, FT = 0.016;                 // poignet / pied : hauteur voulue au sol
/** Pose de la montée à l'instant t (s) : renvoie les angles et l'avancement. */
function monteeBase(t, o = {}) {
  const T = profil([[0, 4], [0.3, 45], [0.58, 105], [0.85, 150], [1.05, 172], [1.25, 180]])(t);
  const thR = profil([[0, -49.5], [0.58, -85], [0.85, -150], [1.05, -175], [1.25, -180]])(t);
  const thL = profil([[0, FENTE.th], [0.58, FENTE2.th], [0.8, 20], [0.95, -60], [1.1, -150], [1.25, -180]])(t);
  const snL = profil([[0, FENTE.sn], [0.58, FENTE2.sn], [0.8, 20], [0.95, -60], [1.1, -150], [1.25, -180]])(t);
  const p = {
    T, lean: T - 0, thL, snL, thR, snR: thR, sha: 8, hf: 1, wr: profil([[0, 80], [0.58, 85], [1.25, 88]])(t),
    anL: profil([[0, 0], [0.7, 0], [0.85, 40], [0.97, 55], [1.25, 50]])(t), fL: profil([[0, 1], [0.7, 1], [0.85, 0.3], [0.97, 0], [1.25, 0]])(t),
    anR: profil([[0, 40], [0.6, 40], [0.85, 50], [1.25, 50]])(t), fR: profil([[0, 0.4], [0.6, 0.4], [0.75, 0], [1.25, 0]])(t), nk: profil([[0, -10], [0.58, -26], [1.25, -24]])(t), ...o,
  };
  return p;
}
const T_TOUCHE = 0.58, T_LACHE = 0.85, T_FIN = 1.25;
const DIFF = profil([[0, 4], [0.58, 14], [0.9, 8], [1.25, 0]]); // lean = T - DIFF (flexion de la colonne)

/** Hauteur du point le plus bas des pieds (sol) et abscisse de la pointe du pied avant dans une pose (racine en (0, 1, 0)). */
const solPose = P => ({ sol: Math.min(P.toL[1] - 0.016, P.heL[1] - 0.024, P.anL[1] - 0.042, P.toR[1] - 0.016, P.heR[1] - 0.024), x: P.toL[0] });
/** Cible du poignet depuis l'épaule : D devant la pointe du pied avant, à HW du sol. */
function cibleMains(P, D) { const s = solPose(P); return [D + s.x - P.shR[0], s.sol + HW - P.shR[1]]; }
/** Bras qui amènent le poignet sur la cible, pour la pose q (l'épaule monte un peu quand le bras est levé : on recalcule avec les bras trouvés). */
function brasCible(q, D) {
  let b = brasVers(...cibleMains(mesure(q), D));
  for (let i = 0; i < 3; i++) b = brasVers(...cibleMains(mesure({ ...q, ...b }), D));
  return b;
}
/** Distance des mains devant la pointe du pied avant : bras tendus, poignets au sol quand le tronc est en bas (T_TOUCHE). */
const DIST_MAINS = (() => {
  const q = { ...monteeBase(T_TOUCHE), ar: 60, fa: 60 }, P = mesure(q), s = solPose(P), dy = s.sol + HW - P.shR[1];
  return P.shR[0] - s.x + Math.sqrt(0.507 * 0.507 - dy * dy);
})();
// Entre le toucher des mains et le décollage des pieds : bras tendus (50,5 cm), mains immobiles ; l'épaule tourne autour des mains (angle PSI),
// la hanche s'en déduit (épaule - tronc) et les jambes (cuisse, tibia) en découlent pour que le pied avant reste à plat au sol.
const PIED_AV = [-0.15, 0.078]; // cheville du pied avant à plat, par rapport à la pointe du pied (m)
const T0 = 105, T1 = 130, PSI1 = 15, ARM = 0.505;
const PSI0 = (() => {
  const P = mesure({ ...monteeBase(T_TOUCHE), ar: 60, fa: 60 }), s = solPose(P);
  return Math.atan2(DIST_MAINS - (P.shR[0] - s.x), -(HW - (P.shR[1] - s.sol))) * DEG;
})();
function phase2(t) {
  const T = profil([[T_TOUCHE, T0], [T_LACHE, T1], [1.05, 172], [T_FIN, 180]])(t), psi = profil([[T_TOUCHE, PSI0], [T_LACHE, PSI1], [T_FIN, 0]])(t), b = monteeBase(t);
  const P = mesure({ ...b, T, lean: T - DIFF(t), ar: psi, fa: psi });
  const S = [DIST_MAINS - ARM * Math.sin(psi / DEG), HW + ARM * Math.cos(psi / DEG)]; // épaule voulue, depuis la pointe du pied (x) et le sol (y)
  const hanche = [S[0] - (P.shR[0] - P.hpL[0]), S[1] - (P.shR[1] - P.hpL[1])];
  // juste avant le décollage le pied avant se soulève de 10 cm à la verticale : ce sont alors les mains (immobiles) qui servent d'appui, la jambe peut partir sans entraîner le corps
  const lev = 0.10 * facile(Math.min(1, Math.max(0, (t - (T_LACHE - 0.3)) / 0.3)));
  const j = jambesVers(hanche[0], hanche[1], PIED_AV[0], PIED_AV[1] + lev);
  // après le décollage, la jambe avant se lève à la verticale (elle rejoint l'autre)
  const w = t <= T_LACHE ? 0 : facile((t - T_LACHE) / (T_FIN - T_LACHE));
  const up = profil([[T_LACHE, 0], [1.0, 0.12], [1.12, 0.45], [1.2, 0.8], [T_FIN, 1]])(t);
  const thL = j.th + (-180 - j.th) * Math.max(w * 0, up), snL = j.sn + (-180 - j.sn) * up;
  return { ...b, T, lean: T - DIFF(t), thL, snL, anL: t <= T_LACHE ? 0 : 50 * facile(Math.min(1, (t - T_LACHE) / 0.1)), fL: t <= T_LACHE ? 1 : 1 - facile(Math.min(1, (t - T_LACHE) / 0.1)), ar: psi, fa: psi };
}
function montee(t, o = {}) {
  if (t > T_TOUCHE + 1e-9) return { ...phase2(t), ...o };
  const b = monteeBase(t, o);
  return { ...b, lean: b.T - DIFF(t) };
}
/** Bras à l'instant t : en l'air au départ, puis vers les mains posées (cible fixe par rapport au pied d'appui) ; ensuite ils sont donnés par la pose. */
function brasATR(t, p) {
  if (t > T_TOUCHE + 1e-9) return { ar: p.ar, fa: p.fa };
  const haut = { ar: 180 - p.T, fa: 180 - p.T };
  const w = profil([[0, 0], [0.12, 0], [T_TOUCHE, 1]])(t);
  const c = brasCible(p, DIST_MAINS);
  return { ar: haut.ar + (c.ar - haut.ar) * w, fa: haut.fa + (c.fa - haut.fa) * w };
}
/** Clés de la montée (t = 0 … T_FIN), toutes les 0,05 s ; pieds posés au début, mains posées dès T_TOUCHE, pieds lâchés à T_LACHE. */
function cles(label0) {
  const keys = [];
  for (let t = 0; t <= T_FIN + 1e-6; t += 0.05) {
    const tt = Math.round(t * 100) / 100, p = montee(tt);
    const o = {};
    if (tt === 0) o.label = label0;
    if (Math.abs(tt - 0.6) < 1e-6) { o.label = 'Poser les mains loin devant, bras tendus'; }
    if (Math.abs(tt - 0.85) < 1e-6) { o.label = 'Lancer la jambe arrière tendue, pousser sur la jambe avant'; }
    if (Math.abs(tt - 1.25) < 1e-6) o.label = 'ATR : corps aligné et gainé, jambes serrées';
    const b = brasATR(tt, p);
    keys.push(KW(tt, { ...p, ...b, wr: 90 - b.fa }, o)); // poignet : la main reste à plat, doigts vers l'avant
  }
  return keys;
}
/** Descente = la montée à l'envers (on redescend par où on est monté : une jambe après l'autre, les mains partent en dernier). */
function clesDescente(label0, labelFin) {
  const keys = cles('').reverse().map(k => ({ ...k, t: (T_FIN - k.t) * 1.7, label: undefined, plant: undefined }));
  keys[0].label = label0;
  keys[keys.length - 1].label = labelFin;
  return keys;
}

/** Valse : tour sur les mains en ATR (deg = 180 ou 360). */
export const atrValse = (deg = 180) => {
  const turn = [];
  const steps = deg / 90;
  let t = 0;
  for (let i = 1; i <= steps; i++) {
    t += 0.42;
    turn.push(KW(t, { ...ATR, yaw: 90 * i }, { plant: i % 2 ? ['handL'] : ['handR'], label: i === 1 ? 'Tourner en déplaçant une main après l’autre' : undefined }));
    t += 0.18;
    turn.push(KW(t, { ...ATR, yaw: 90 * i }, { plant: HANDS }));
  }
  return {
    keys: chain(toLunge(), lungeToATR(), [KW(0, ATR), ...turn], atrToLunge({ yaw: deg }), finish(0.45, { yaw: deg })),
    thumb: 1.9,
  };
};

/** Healy : ATR, ½ tour en avant sur un bras, arrivée en appui dorsal. */
export const atrHealy = () => ({
  keys: chain(
    toLunge(), lungeToATR(),
    [KW(0, ATR, { label: 'ATR' }),
      K(0.45, { lean: 186, sp: 0, hp: [0, 0, 0], kn: 0, yaw: 90, sh: [180, 8, 0], shR: [180, 30, 0], el: 0, hf: 1, an: 50, ff: 0 }, { plant: ['handL'], label: 'Pivoter en avant sur un bras, corps tendu' }),
      K(0.85, { lean: 176, yaw: 180, sh: [176, 8, 0], hR: 1 }, { plant: HANDS }),
      K(1.35, { lean: 120, yaw: 180, sp: 0, hp: [8, 0, 0], sh: [-40, 8, 0], el: 0, nk: 10, an: 40 }, { label: 'Descendre corps tendu' }),
      K(1.75, { lean: 74, yaw: 180, sp: 0, hp: [0, 0, 0], sh: [-74, 6, 0], el: 0, hf: 1, an: 20, ff: 0.3, nk: 10 }, { label: 'Arriver en appui dorsal, bras tendus' })],
    hold([K(0, {})], 0.7),
  ),
  thumb: 1.9,
});

/** ATR face au mur (fiche « ATR » niveau A) : le mur et le bloc triangulaire sont DERRIÈRE l'élève (côté -x).
 * Mains au sol, les pieds montent le plan incliné puis le mur ; ventre face au mur, seuls les pieds le touchent ; on roule en s'éloignant du mur. */
/** Montée face au mur : mains posées, bras verticaux, hanches au-dessus des épaules ; les pieds, d'abord sur un bloc au pied du mur, montent le long du mur
 * (cheville sur une droite verticale) pendant que le tronc s'incline vers le mur. s = 0 (pieds sur le bloc) … 1 (ATR, pointes de pieds contre le mur). */
const BLOC_H = 0.38, X_MUR = -0.5;
function poseMur(s) {
  const T = 176 - 12 * s, base = { T, lean: T, sha: 8, hf: 1, wr: 90, ar: 0, fa: 0, nk: -24 + 10 * s, anL: 0, anR: 0, fL: 0, fR: 0 };
  const P = mesure({ ...base, thL: -180, snL: -180, thR: -180, snR: -180 });
  const S = [0, HW + ARM], hip = [S[0] - (P.shR[0] - P.hpL[0]), S[1] - (P.shR[1] - P.hpL[1])];
  const xa = -0.26 + (-0.12) * s, ya = BLOC_H + 0.1 + (1.74 - BLOC_H - 0.1) * s;
  const j = jambesVers(hip[0], hip[1], xa, ya);
  // hanche et genou donnés sans repli à ±180° (les cuisses passent près de la verticale) : pas de tour complet entre deux images
  return { ...base, hp: [j.th + base.lean, 0, 0], kn: j.th - j.sn };
}
const climb = (t0, d, s0, s1, label, n = 10) => Array.from({ length: n }, (_, k) => KW(t0 + d * (k + 1) / n, poseMur(s0 + (s1 - s0) * facile((k + 1) / n)), k === n - 1 && label ? { label } : {}));
export const atrFaceMur = () => ({
  props: [
    { k: 'box', at: 0.5, ref: 'wrR', dx: 0, x0: X_MUR - 0.15, x1: X_MUR, z0: -0.9, z1: 0.9, h: 2.2, color: '#475569', solid: false, wall: true },
    { k: 'box', at: 0.5, ref: 'wrR', dx: 0, x0: X_MUR, x1: X_MUR + 0.4, z0: -0.4, z1: 0.4, h: BLOC_H, color: '#0ea5e9' },
  ],
  keys: [KW(0, poseMur(0), { label: 'Mains au sol, pieds sur le bloc au pied du mur' }), KW(0.5, poseMur(0)),
    ...climb(0.5, 1.6, 0, 1, 'Monter les pieds contre le mur, ventre face au mur'),
    KW(4.1, poseMur(1), { label: 'Tenir 3 secondes, regarder les mains' }),
    ...climb(4.1, 1.6, 1, 0, 'Redescendre les pieds sur le bloc'), KW(6.2, poseMur(0), { label: 'On finit pieds sur le bloc' })],
  thumb: 2.6,
});

/** Placement du dos sur le bloc puis ATR dos au mur. */
export const placementDosAtrMur = () => ({
  props: [
    { k: 'box', x0: -1.3, x1: -0.6, z0: -0.4, z1: 0.4, h: 0.42, color: '#0ea5e9' },
    { k: 'box', x0: 0.25, x1: 0.49, z0: -0.9, z1: 0.9, h: 2.0, color: '#64748b', solid: false, wall: true },
  ],
  keys: chain(
    [KW(0, { lean: 182, T: 182, th: -58, sn: -58, ar: 0, fa: 0, hf: 1, wr: 88, ff: 0, an: 10, nk: -22 }, { label: 'Pieds sur le bloc, jambes tendues : dos et bras alignés', plant: ALL4 })],
    hold([KW(0, {})], 1.4, { label: 'Tenir 3 secondes (placement du dos)' }),
    [KW(0, {}),
      KW(0.6, { lean: 182, T: 182, thR: -178, snR: -178, thL: -58, snL: -58, anR: 50 }, { label: 'Monter une jambe…', plant: ['handR', 'handL', 'footL'] }),
      KW(1.2, { ...ATR, lean: 186, T: 186, th: -186, sn: -186 }, { label: '… puis l’autre : pieds contre le tapis au mur', plant: HANDS })],
    hold([KW(0, {})], 1.4, { label: 'Tenir 3 secondes' }),
    [KW(0, {}), KW(0.6, { lean: 182, T: 182, thR: -178, snR: -178, thL: -58, snL: -58, anL: 10 }, { label: 'Redescendre sur le bloc' }),
      KW(1.2, { lean: 182, T: 182, th: -58, sn: -58, an: 10 }, { plant: ALL4 })],
  ),
  thumb: 2.9,
});

/** Pose de l'ATR à la fin de la montée, inclinée de `incl` degrés vers le mur (talons contre le tapis) ; bras verticaux, mains à plat. */
function poseATR(incl = 0, o = {}) {
  const p = montee(T_FIN), T = 180 + incl;
  return { ...p, T, lean: T, thL: -180 - incl * 0.6, snL: -180 - incl * 0.6, thR: -180 - incl * 0.6, snR: -180 - incl * 0.6, ar: 0, fa: 0, wr: 90, ...o };
}
/** Passage de l'ATR vertical à l'ATR incliné (talons au mur) et retour, échantillonné (la main reste immobile : poses toutes cohérentes). */
function incline(sens, dt = 0.3, label, amp = 10) {
  const n = 5;
  return Array.from({ length: n }, (_, k) => {
    const x = facile((k + 1) / n), u = sens > 0 ? x : 1 - x;
    return KW(dt * (k + 1) / n, poseATR(amp * u), k === n - 1 && label ? { label } : {});
  });
}
const MUR_ATR = (at, h = 2.0) => ({ k: 'box', at, ref: 'heR', dx: 0.03, x0: 0, x1: 0.3, z0: -0.9, z1: 0.9, h, color: '#64748b', solid: false, wall: true }); // tapis au mur : les talons le touchent

/** ATR dos au mur (arrivée des talons contre le tapis au mur). */
export const atrDosMur = () => ({
  props: [MUR_ATR(T_FIN + 0.3)],
  keys: chain(cles('Grande fente avant, regard vers les mains'), [KW(0, poseATR(0)), ...incline(1, 0.3, 'Pieds contre le tapis au mur')],
    hold([KW(0, {})], 2.4, { label: 'Tenir 3 secondes, regarder les mains' }), [KW(0, poseATR(10)), ...incline(-1, 0.3)],
    clesDescente('Redescendre une jambe après l’autre', 'Finir en fente, bras en haut')),
  thumb: 2.0,
});

/** ATR puis tomber à plat dos, corps gainé. */
export const atrPlatDos = ({ impulsion = false } = {}) => ({
  props: [{ k: 'box', x0: 0.15, x1: 2.3, z0: -0.7, z1: 0.7, h: 0.12, color: '#2563eb' }],
  keys: chain(
    toLunge(),
    impulsion
      ? [KW(0, { lean: 0, T: 4, thL: 52, snL: -8, thR: -24, snR: -24, ar: 176, fa: 176, anR: 25, fR: 0.5 }),
        KW(0.32, { lean: 62, T: 82, thL: 62, snL: -12, thR: -78, snR: -78, ar: up(82), fa: up(82), wr: 70, anR: 40, fR: 0 }, { label: 'Lancer fort la jambe arrière' }),
        KW(0.55, { lean: 112, T: 125, thL: 30, snL: -14, thR: -135, snR: -135, ar: up(125), fa: up(125), wr: 85, hf: 1, anR: 55 }, { label: 'Pousser fort dans les épaules : franchir la marque', plant: HANDS }),
        KW(0.85, { lean: 160, T: 168, thL: -96, snL: -96, thR: -170, snR: -170, ar: up(168), fa: up(168), anL: 50, fL: 0 }, { plant: [] , fly: 0.25 }),
        KW(1.05, { ...ATR }, { land: true, plant: HANDS, label: 'Arriver en ATR, bras tendus, gainé' })]
      : lungeToATR(),
    [KW(0, ATR),
      KW(0.45, { ...ATR, lean: 220, T: 220, th: -220, sn: -220, ar: up(220), fa: up(220), nk: -10 }, { label: 'Rester gainé : bras, dos, jambes alignés' }),
      KW(0.75, { ...ATR, lean: 262, T: 262, th: -262, sn: -262, ar: up(262), fa: up(262), hf: 0, wr: 0, nk: 0 }, { plant: [], label: 'Arriver sur le dos d’un bloc' }),
      KW(1.0, { ...ATR, lean: 270, T: 270, th: -270, sn: -270, ar: up(270), fa: up(270), hf: 0, wr: 0, nk: 0, an: 40 })],
    hold([KW(0, {})], 0.7),
  ),
  thumb: 1.95,
});

/** ATR puis tomber à plat ventre (préparation du flip). */
export const atrPlatVentre = () => ({
  props: [{ k: 'wedge', x0: -1.0, x1: -0.2, z0: -0.45, z1: 0.45, h0: 0.6, h1: 0.6, color: '#0ea5e9' }, { k: 'box', x0: -0.2, x1: 2.0, z0: -0.7, z1: 0.7, h: 0.12, color: '#2563eb' }],
  keys: chain(
    [KW(0, { lean: 200, T: 210, thR: -150, snR: -150, thL: -120, snL: -200, ar: 0, fa: 0, hf: 1, wr: 88, an: 40, ff: 0, nk: -20, yaw: 180 }, { label: 'Mains au sol, un pied sur le bloc', plant: HANDS }),
      KW(0.7, { ...ATR, yaw: 180 }, { label: 'ATR : regarder les mains, « se grandir »' })],
    hold([KW(0, {})], 0.5),
    [KW(0, {}),
      KW(0.45, { ...ATR, yaw: 180, lean: 220, T: 220, th: -220, sn: -220, ar: up(220), fa: up(220) }, { label: 'Tomber à plat ventre, corps gainé et aligné' }),
      KW(0.75, { ...ATR, yaw: 180, lean: 262, T: 262, th: -262, sn: -262, ar: up(262), fa: up(262), hf: 0, wr: 0 }, { plant: [] }),
      KW(0.95, { ...ATR, yaw: 180, lean: 270, T: 270, th: -270, sn: -270, ar: up(270), fa: up(270), hf: 0 })],
    hold([KW(0, {})], 0.6),
  ),
  thumb: 1.0,
});

/** ATR push-ups (pompes en ATR) : dos au mur, talons contre le tapis, plier les bras jusqu'à ce que la tête frôle le sol, repousser. 2 répétitions. */
export const atrPompes = () => {
  // épaule au-dessus des mains (bras tendus) puis 31 cm au-dessus : coudes pliés vers l'arrière (côté du dos, vers le mur)
  const arms = u => (u < 1e-6 ? { ar: 0, fa: 0 } : brasVers(0.01 * u, -(0.505 - 0.195 * u), 1));
  const pose = u => { const a = arms(u); return poseATR(10, { ...a, wr: 90 - a.fa, nk: -24 + 6 * u }); };
  const keys = [KW(0, pose(0))];
  let t = 0;
  const seg = (d, u0, u1, label) => { for (let k = 1; k <= 6; k++) keys.push(KW(t + d * k / 6, pose(u0 + (u1 - u0) * facile(k / 6)), k === 6 && label ? { label } : {})); t += d; };
  keys.push(KW(0.5, pose(0))); t = 0.5;
  seg(1.0, 0, 1, 'Plier les bras : la tête frôle le sol devant les mains, coudes vers l’arrière');
  seg(1.0, 1, 0, 'Repousser jusqu’à avoir les bras tendus');
  seg(1.0, 0, 1);
  seg(1.0, 1, 0, 'Bras tendus, corps aligné');
  keys.push(KW(t + 0.4, pose(0)));
  return {
    props: [MUR_ATR(T_FIN + 0.3)],
    keys: chain(cles('Grande fente avant, regard vers les mains'), [KW(0, poseATR(0)), ...incline(1, 0.3, 'ATR dos au mur, talons contre le tapis')], keys, [KW(0, poseATR(10)), ...incline(-1, 0.3)],
      clesDescente('Redescendre une jambe après l’autre', 'Finir en fente, bras en haut')),
    thumb: 3.2,
  };
};
