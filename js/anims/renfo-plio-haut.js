// Renforcement musculaire, pliométrie haut du corps (demande de Gabin 15/12/2026).
// Charges tenues : `charges` (js/engine/charges.js). Modèles : renfo2.js (repetitions, haltères), renfo3.js, renfo.js.
import { KW } from './pose.js';
import { ST, HANDS } from './blocks.js';
import { repetitions } from './renfo2.js';
import { fk, REST } from '../engine/skeleton.js';

const S = (t, o = {}, meta) => KW(t, { ...ST, hpa: 5, ...o }, meta);


// ---- Outils des pompes (copie des outils de street.js : bras à partir de la position du poignet, position de pompe)
const D = 180 / Math.PI;
const UA = 0.27, FA = 0.24; // bras, avant-bras (m)
/** Angles (vus de profil) du bras pour aller de l'épaule au poignet : (dx vers l'avant, dy vers le haut), coude vers l'arrière / le bas. */
function bras(dx, dy) {
  const d = Math.min(Math.hypot(dx, dy), UA + FA - 0.003);
  const phi = Math.atan2(dx, -dy) * D;
  const beta = Math.acos(Math.max(-1, Math.min(1, (UA * UA + d * d - FA * FA) / (2 * UA * d)))) * D;
  const gam = Math.acos(Math.max(-1, Math.min(1, (FA * FA + d * d - UA * UA) / (2 * FA * d)))) * D;
  return { ar: phi - beta, fa: phi + gam };
}
/** Positions (m) des points du squelette pour une pose en angles de profil, racine en (0, 1, 0). */
const mesure = p => fk({ ...REST, ...KW(0, p).c }, [0, 1, 0], {}).P;
const facile = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
/** Épaule par rapport au bout du pied (m) pour une pose donnée. */
const epauleRel = (base, ang, ref = 'toR') => { const P = mesure(base(ang)); return [P.shR[0] - P[ref][0], P.shR[1] - P[ref][1]]; };

/**
 * Mouvement décrit par des états { t, a (angle du corps), tgt? (poignet : dx, dy depuis l'épaule), o? (autres angles), plant?, label? },
 * échantillonné toutes les ~0,1 s : les poses intermédiaires restent cohérentes (mains fixes, pieds fixes).
 * base(a) = pose du corps à l'angle a ; cible(a) = position du poignet quand les mains sont posées.
 */
function parEtats(E, base, cible, thumb, poignet = null) {
  const avecBras = (a, tg) => { const b = bras(...tg); return poignet ? { ...b, wr: poignet(b.fa) } : b; };
  const poseDe = (e, a) => ({ ...base(a, e.o), ...avecBras(a, e.tgt || cible(a)), ...e.o });
  const keys = [];
  E.forEach((e, i) => {
    if (i) {
      const e0 = E[i - 1], n = Math.max(1, Math.round((e.t - e0.t) / 0.1));
      for (let k = 1; k < n; k++) {
        const x = e.doux ? facile(k / n) : k / n, a = e0.a + (e.a - e0.a) * x;
        const tg0 = e0.tgt || cible(a), tg1 = e.tgt || cible(a);
        const eo = {};
        for (const key of new Set([...Object.keys(e0.o || {}), ...Object.keys(e.o || {})])) {
          const v0 = (e0.o || {})[key] ?? base(a)[key], v1 = (e.o || {})[key] ?? base(a)[key];
          eo[key] = v0 + (v1 - v0) * x;
        }
        keys.push(KW(e0.t + (e.t - e0.t) * x, { ...base(a, eo), ...avecBras(a, [tg0[0] + (tg1[0] - tg0[0]) * x, tg0[1] + (tg1[1] - tg0[1]) * x]), ...eo }));
      }
    }
    keys.push(KW(e.t, poseDe(e, e.a), { ...(e.label ? { label: e.label } : {}), ...(e.plant ? { plant: e.plant } : {}) }));
  });
  return { keys, thumb };
}

// ---- Pompe explosive (pectoraux) : on descend, on pousse si fort que les mains décollent, réception mains souples, on enchaîne
const pompeBase = (ang, o = {}) => ({ lean: 90 - ang, T: 90 - ang, th: ang - 90, sn: ang - 90, sha: 0, wr: 85, hf: 1, ff: 0, an: 42 + ang, nk: -8, ...o });
const pompeRel = ang => epauleRel(pompeBase, ang);
const pompeCible = aTop => a => { const [sx0] = pompeRel(aTop), [sx, sy] = pompeRel(a); return [sx0 - sx, 0.042 - 0.016 - sy]; };
function angleHaut() {
  let lo = 0, hi = 85;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; const P = mesure(pompeBase(m)); if (P.shR[1] - P.toR[1] + 0.016 < 0.042 + 0.505) lo = m; else hi = m; }
  return lo;
}
const pompeExplosive = () => {
  const aT = angleHaut(), cible = pompeCible(aT);
  const air = { a: aT + 8, o: { hf: 0.2 } };
  const E = [
    { t: 0, a: aT, plant: HANDS, label: 'Planche : bras tendus, corps aligné, mains sous les épaules' },
    { t: 0.4, a: aT },
    { t: 0.95, a: 4, doux: true, label: 'Descendre en contrôlant : poitrine près du sol' },
    { t: 1.15, a: aT + 3, o: { hf: 0.4 }, label: 'Pousser très fort : les mains décollent du sol' },
    { t: 1.4, ...air, tgt: (([x, y]) => [x, y + 0.11])(cible(aT + 8)), plant: [] },
    { t: 1.66, a: aT + 1, plant: HANDS, label: 'Réception : mains posées au même endroit, bras presque tendus' },
    { t: 2.0, a: 9, label: 'Amortir en fléchissant les bras, puis repartir aussitôt' },
    { t: 2.2, a: aT + 3, o: { hf: 0.4 }, plant: [] },
    { t: 2.45, ...air, tgt: (([x, y]) => [x, y + 0.11])(cible(aT + 8)) },
    { t: 2.71, a: aT + 1, plant: HANDS },
    { t: 3.05, a: 9 },
    { t: 3.55, a: aT, doux: true, label: 'On finit bras tendus' },
    { t: 3.95, a: aT },
  ];
  return parEtats(E, pompeBase, cible, 1.5);
};

// ---- Pompe explosive contre le mur, mains serrées (triceps) : on se laisse tomber vers le mur, on repousse, les mains quittent le mur
const MUR_X = 0.65;
const MUR = { k: 'box', x0: MUR_X, x1: MUR_X + 0.1, z0: -1.1, z1: 1.1, h: 3.0, color: '#94a3b8', solid: false };
const murBase = (ang, o = {}) => ({ lean: 90 - ang, T: 90 - ang, th: ang - 90, sn: ang - 90, sha: -13, wr: 80, hf: 0, ff: 1, an: 0, nk: -6, hpa: 3, ...o });
const murRel = ang => epauleRel(murBase, ang);
const pompeMur = () => {
  const aT = 72;
  const [hx, hy] = murRel(aT);
  const H = [hx + 0.47, hy - 0.04]; // poignets sur le mur, un peu sous la hauteur des épaules (position par rapport au pied)
  const cible = a => { const [sx, sy] = murRel(a); return [H[0] - sx, H[1] - sy]; };
  const loin = a => { const [x, y] = cible(a); return [x - 0.1, y]; }; // mains décollées du mur
  const E = [
    { t: 0, a: aT, plant: HANDS, label: 'Debout incliné face au mur, mains serrées sur le mur, bras presque tendus' },
    { t: 0.4, a: aT },
    { t: 0.85, a: 60, doux: true, label: 'Se laisser tomber vers le mur : les coudes plient, le front s’approche' },
    { t: 1.0, a: 63, label: 'Repousser très fort : les mains quittent le mur' },
    { t: 1.2, a: aT + 3, tgt: loin(aT + 3), plant: [] },
    { t: 1.4, a: aT + 1, plant: HANDS, label: 'Se rattraper : mains serrées reposées sur le mur, coudes souples' },
    { t: 1.8, a: 60, label: 'Amortir et repartir aussitôt' },
    { t: 1.95, a: 63, plant: [] },
    { t: 2.15, a: aT + 3, tgt: loin(aT + 3) },
    { t: 2.35, a: aT + 1, plant: HANDS },
    { t: 2.75, a: 60 },
    { t: 3.2, a: aT, doux: true, label: 'On finit bras tendus' },
    { t: 3.6, a: aT },
  ];
  const r = parEtats(E, murBase, cible, 1.2, fa => Math.max(-90, Math.min(90, 180 - fa)));
  return { ...r, props: [MUR], pinAir: HANDS };
};

// ---- Lancer de medicine ball vers le haut (deltoïdes) : ballon à la poitrine, petite flexion, poussée, ballon rattrapé bras tendus
const LH_UP = { ar: 28, fa: 105, sha: 10, wr: 0 };
const LH_DN = { lean: 12, T: 18, th: 42, sn: -22, ar: 24, fa: 100, sha: 10, nk: -4 };
const LH_TOP = { ar: 172, fa: 174, sha: 10, an: 28, ff: 0.5, nk: -8 };
const LH_AMORT = { lean: 12, T: 18, th: 45, sn: -24, ar: 60, fa: 105, sha: 10 };
const lancerHaut = () => ({
  keys: [
    S(0, LH_UP, { label: 'Debout, ballon contre la poitrine, coudes sous le ballon' }),
    S(0.4, LH_UP),
    S(0.85, LH_DN, { label: 'Petite flexion des jambes' }),
    S(1.0, { ar: 100, fa: 115, th: 15, sn: -8, T: 6, lean: 4, sha: 10 }),
    S(1.15, LH_TOP, { label: 'Tendre les jambes et pousser le ballon vers le haut, bras tendus' }),
    S(2.05, LH_TOP, { label: 'Il monte à la verticale : on suit des yeux' }),
    S(2.4, LH_AMORT, { label: 'Le rattraper bras au-dessus de la tête et amortir en fléchissant bras et jambes' }),
    S(2.75, LH_DN, { label: 'On repart aussitôt : on enchaîne sans pause' }),
    S(3.35, LH_UP, { label: 'Ballon contre la poitrine' }),
    S(3.7, LH_UP),
  ],
  charges: [{ k: 'ballon', main: '2', vol: { t0: 1.15, tm: 1.6, t1: 2.05, cible: [0.1, 2.95, 0] } }],
  thumb: 1.7,
});

// ---- Slam ball (grand dorsal) : ballon bras tendus au-dessus de la tête, frappé au sol devant les pieds
const SL_UP = { ar: 172, fa: 174, sha: 10, an: 25, ff: 0.5, nk: -8 };
const SL_DN = { lean: 38, T: 62, th: 70, sn: -34, ar: 38, fa: 38, sha: 10, nk: -22, an: 0, ff: 1 };
const SL_MID = { lean: 18, T: 30, th: 32, sn: -14, ar: 110, fa: 112, sha: 10, nk: -8 };
const slamBall = () => ({
  keys: [
    S(0, SL_UP, { label: 'Debout sur la pointe des pieds, ballon bras tendus au-dessus de la tête' }),
    S(0.5, SL_UP),
    S(0.85, SL_MID, { label: 'Tirer les bras vers le bas de toutes ses forces' }),
    S(1.05, SL_DN, { label: 'Frapper le ballon au sol devant les pieds, buste fléchi' }),
    S(1.45, SL_DN),
    S(1.75, { ...SL_DN, ar: 30, fa: 34 }, { label: 'Le rattraper au rebond, fesses en arrière' }),
    S(2.5, { ...SL_MID, ar: 100, fa: 105 }, { label: 'Se relever en montant le ballon' }),
    S(3.1, SL_UP, { label: 'Bras tendus au-dessus de la tête : on recommence' }),
    S(3.5, SL_UP),
  ],
  charges: [{ k: 'ballon', main: '2', vol: { t0: 0.98, tm: 1.2, t1: 1.8, cible: [0.45, 0.14, 0] } }],
  thumb: 1.1,
});

// ---- Jump shrug (trapèzes) : haltères légères, extension explosive + petit saut + haussement d'épaules
const JS_ARMS = { ar: 0, fa: 4, sha: 10 };
const JS_DN = { lean: 14, T: 20, th: 50, sn: -28, ...JS_ARMS, elv: 0, nk: -6, an: 0, ff: 1 };
const JS_AIR = { lean: 0, T: 0, th: 0, sn: 0, ...JS_ARMS, elv: 8, nk: 4, an: 52, ff: 0 };
const JS_LAND = { lean: 4, T: 8, th: 18, sn: -8, ...JS_ARMS, elv: 1, an: 8, ff: 0.7 };
// Le saut part et revient au même endroit : `fly` compense le décalage du bout du pied entre la pose d'appel et la pose de réception.
const FLY = -0.1;
const jumpShrug = () => {
  const keys = [S(0, { ...JS_ARMS, elv: 0 }, { label: 'Debout, une haltère légère dans chaque main, bras tendus' }), S(0.4, { ...JS_ARMS, elv: 0 })];
  let t = 0.4;
  for (let i = 0; i < 2; i++) {
    keys.push(S(t + 0.35, JS_DN, i === 0 ? { label: 'Petite flexion des genoux, bras tendus' } : {}));
    keys.push(S(t + 0.6, { ...JS_AIR, elv: 8, th: 6, an: 50 }, { fly: FLY, ...(i === 0 ? { label: 'Extension explosive : petit saut et haussement d’épaules en même temps' } : {}) }));
    keys.push(S(t + 0.78, { ...JS_AIR, th: 5, an: 54 }));
    keys.push(S(t + 0.96, JS_LAND, { land: true, ...(i === 0 ? { label: 'Réception souple, épaules relâchées' } : {}) }));
    keys.push(S(t + 1.2, { ...JS_DN, elv: 0 }));
    t += 1.2;
  }
  keys.push(S(t + 0.6, { ...JS_ARMS, elv: 0 }, { label: 'Debout, bras tendus' }));
  keys.push(S(t + 0.9, { ...JS_ARMS, elv: 0 }));
  return {
    keys,
    charges: [{ k: 'haltere', main: 'R', axe: 'avant' }, { k: 'haltere', main: 'L', axe: 'avant' }],
    thumb: 1.5,
  };
};

// ---- Curl explosif à rebond (biceps) : on monte vite, on redescend vite, on repart du bas sans pause
const CE_BAS = { ar: 0, fa: 6, sha: 10, wr: 0 };
const CE_HAUT = { ar: 6, fa: 150, sha: 10, wr: 0 };
const curlExplosif = () => ({
  keys: repetitions({ ...ST, hpa: 6, ...CE_BAS }, { ...ST, hpa: 6, ...CE_HAUT }, {
    n: 4, t0: 0.5, aller: 0.28, retour: 0.3, pauseB: 0.04, pauseA: 0.03,
    labels: { depart: 'Debout, une haltère légère dans chaque main, bras tendus, paumes vers l’avant', aller: 'Monter l’haltère le plus vite possible, coudes collés au corps', retour: 'La laisser redescendre vite et repartir aussitôt du bas, sans pause' },
  }),
  charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
  thumb: 1.3,
});

// ---- Lâcher-rattraper de medicine ball (avant-bras) : le ballon tombe de 10-15 cm, on le rattrape en serrant fort
const LR_TENU = { ar: 86, fa: 86, sha: 14, wr: 0 };
const LR_RATT = { ar: 68, fa: 68, sha: 14, wr: 0 };
const lacherRattraper = () => ({
  keys: [
    S(0, LR_TENU, { label: 'Debout, bras tendus devant à hauteur de poitrine, ballon tenu entre les paumes, au bout des doigts' }),
    S(0.9, LR_TENU),
    S(1.0, LR_TENU, { label: 'Ouvrir les mains : le ballon tombe d’environ 10 à 15 cm' }),
    S(1.2, LR_RATT, { label: 'Le rattraper aussitôt en serrant fort avec les doigts et les avant-bras' }),
    S(1.5, LR_RATT),
    S(2.1, LR_TENU, { label: 'Remonter le ballon à hauteur de poitrine' }),
    S(2.6, LR_TENU),
  ],
  charges: [{ k: 'ballon', main: '2', vol: { t0: 1.0, tm: 1.14, t1: 1.2, cible: [0.52, 1.15, 0] } }],
  thumb: 0.9,
});

export const DEFS = {
  'pompe-explosive': pompeExplosive,
  'pompe-explosive-mur': pompeMur,
  'lancer-medecine-ball-haut': lancerHaut,
  'slam-ball': slamBall,
  'jump-shrug': jumpShrug,
  'curl-explosif-rebond': curlExplosif,
  'lacher-rattraper-medecine-ball': lacherRattraper,
};
