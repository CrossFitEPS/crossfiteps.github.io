// Renforcement musculaire, pliométrie bas du corps et tronc (demande de Gabin 15/12/2026).
// Charges tenues : `charges` (js/engine/charges.js). Modèles : renfo2.js (repetitions, haltères), renfo3.js, renfo.js.
import { KW } from './pose.js';
import { ST } from './blocks.js';

// Image clé en angles vus de profil, à partir de la position debout (écart léger des pieds hpa = 5).
const S = (t, o = {}, meta) => KW(t, { ...ST, hpa: 0, ...o }, meta);
const A0 = { ar: 6, fa: 12, sha: 6 };            // bras le long du corps

// ------------------------------------------------------------------ pogo jumps (mollets)
// Petits sauts rebondis sur l'avant des pieds, jambes presque tendues (genoux jamais verrouillés), 3 sauts enchaînés.
const PG_ARMS = { ar: 8, fa: 40, sha: 10 };
const PG_ON = { lean: 2, T: 3, th: 12, sn: -8, an: 36, ff: 0, hpa: 0, ...PG_ARMS };   // contact : avant des pieds
const PG_DIP = { lean: 4, T: 6, th: 16, sn: -10, an: 32, ff: 0, hpa: 0, ...PG_ARMS };  // amorti très court
function pogo() {
  const f = 0.28, P = f + 0.17, t0 = 1.2;
  const k = [
    S(0, A0, { label: 'Départ debout, pieds largeur de hanches' }),
    S(0.6, { ...PG_ARMS }, { label: 'Monter sur l’avant des pieds, jambes presque tendues' }),
    S(t0 - 0.1, PG_DIP),
  ];
  for (let i = 0; i < 3; i++) {
    const t = t0 + i * P;
    k.push(KW(t, { ...ST, ...PG_ON }, { fly: 0, ...(i === 0 ? { label: 'Rebondir : pousser avec les chevilles, genoux presque tendus' } : {}) }));
    k.push(KW(t + f * 0.25, { ...ST, lean: 0, T: 0, th: 7, sn: -5, an: 42, ff: 0, hpa: 0, ...PG_ARMS }));
    k.push(KW(t + f * 0.5, { ...ST, lean: 0, T: 0, th: 6, sn: -4, an: 46, ff: 0, hpa: 0, ...PG_ARMS }));
    k.push(KW(t + f * 0.8, { ...ST, lean: 0, T: 0, th: 9, sn: -6, an: 40, ff: 0, hpa: 0, ...PG_ARMS }));
    k.push(KW(t + f, { ...ST, ...PG_ON }, { land: true, ...(i === 0 ? { label: 'Réception sur l’avant des pieds, rebondir tout de suite' } : {}) }));
    k.push(KW(t + f + 0.08, { ...ST, ...PG_DIP }));
  }
  const te = t0 + 2 * P + f + 0.16;
  k.push(S(te + 0.5, A0, { label: 'Debout' }));
  return k;
}

// ------------------------------------------------------------------ sauts talons-fesses (ischio-jambiers)
// Saut vertical : en l'air les genoux se plient, les talons montent vers les fesses ; réception souple puis nouveau saut.
const TF_DOWN = { lean: 20, T: 28, th: 62, sn: -26, hpa: 0, an: -8, ff: 0, nk: -6, ar: -35, fa: -30, sha: 8, wr: 0 };
const TF_PUSH = { lean: 6, T: 10, th: 24, sn: -14, hpa: 0, an: 20, ff: 0, nk: -4, ar: 30, fa: 30, sha: 8, wr: 0 };
const TF_TOFF = { lean: 2, T: 3, th: 12, sn: -8, hpa: 0, an: 36, ff: 0, ar: 120, fa: 120, sha: 10 };
function talonsFesses() {
  const jump = (t, label) => [
    KW(t - 0.12, { ...ST, ...TF_PUSH }),
    KW(t, { ...ST, ...TF_TOFF }, { fly: 0, label }),
    KW(t + 0.12, { ...ST, lean: 0, T: 0, th: 2, sn: -62, hpa: 0, an: 50, ff: 0, ar: 110, fa: 120, sha: 10 }),
    KW(t + 0.23, { ...ST, lean: 0, T: 0, th: 2, sn: -128, hpa: 0, an: 40, ff: 0, ar: 100, fa: 125, sha: 10 }, { label: 'Les talons touchent presque les fesses' }),
    KW(t + 0.31, { ...ST, lean: 0, T: 0, th: 4, sn: -85, hpa: 0, an: 46, ff: 0, ar: 110, fa: 120, sha: 10 }),
    KW(t + 0.38, { ...ST, lean: 1, T: 2, th: 7, sn: -22, hpa: 0, an: 40, ff: 0, ar: 100, fa: 110, sha: 10 }),
    KW(t + 0.44, { ...ST, lean: 2, T: 3, th: 10, sn: -8, hpa: 0, an: 34, ff: 0, ar: 90, fa: 90, sha: 10 }, { land: true, label: 'Réception souple sur l’avant des pieds, genoux fléchis' }),
    KW(t + 0.74, { ...ST, ...TF_DOWN }),
  ];
  return [
    S(0, A0, { label: 'Départ debout, pieds largeur de hanches' }),
    S(0.6, TF_DOWN, { label: 'Fléchir légèrement, bras en arrière' }),
    ...jump(0.92, 'Sauter droit en poussant fort dans le sol'),
    ...jump(1.92, 'Rebondir aussitôt : sauter et ramener les talons aux fesses'),
    S(3.4, { ...TF_DOWN, lean: 12, T: 18, th: 40, sn: -18, ar: 30, fa: 30 }),
    S(3.9, A0, { label: 'Debout' }),
  ];
}

// ------------------------------------------------------------------ pont fessier explosif (grands fessiers)
// Dos au sol, pieds à plat : le bassin monte très vite, on redescend en freinant et on rebondit aussitôt.
const PF_DN = { lean: -90, T: -90, th: 152, sn: 0, ar: 90, fa: 90, hf: 1, nk: 10, an: 0, ff: 1 };
const PF_UP = { lean: -112, T: -116, th: 116, sn: 0, ar: 90, fa: 90, hf: 1, nk: 35, an: 0, ff: 1 };
function pontExplosif() {
  const k = [
    S(0, PF_DN, { label: 'Allongé, épaules au sol, genoux fléchis, pieds à plat' }),
    S(0.6, PF_DN),
  ];
  let t = 0.6;
  for (let i = 0; i < 3; i++) {
    k.push(S(t + 0.22, PF_UP, i === 0 ? { label: 'Pousser les talons et monter le bassin le plus vite possible' } : {}));
    k.push(S(t + 0.38, PF_UP));
    k.push(S(t + 0.78, PF_DN, i === 0 ? { label: 'Redescendre en freinant, puis rebondir tout de suite' } : {}));
    k.push(S(t + 0.86, PF_DN));
    t += 0.86;
  }
  k.push(S(t + 0.5, PF_DN, { label: 'Revenir au sol' }));
  return k;
}

// ------------------------------------------------------------------ sauts du patineur (moyens fessiers)
// Corps tourné de 90° : le côté droit mène vers +x. Saut latéral d'une jambe à l'autre, la jambe libre croise derrière ; aller puis retour.
const SK_Y = -90;
const skArms = (R) => (R ? { arR: -25, faR: 15, shaR: 12, arL: 60, faL: 100, shaL: -6 } : { arL: -25, faL: 15, shaL: 12, arR: 60, faR: 100, shaR: -6 });
/** Pose à l'appui sur une jambe (R = jambe droite), l'autre croise derrière. */
const skStance = (R, o = {}) => {
  const [a, b] = R ? ['R', 'L'] : ['L', 'R'];
  return { ...ST, yaw: SK_Y, lean: 8, T: 16, ['th' + a]: 24, ['sn' + a]: -8, ['an' + a]: 0, ['f' + a]: 1, ['hpa' + a]: (a === 'R' ? -6 : 4),
    ['th' + b]: -26, ['sn' + b]: -72, ['an' + b]: 25, ['f' + b]: 0, ['hpa' + b]: -10, nk: -6, ...skArms(R), ...o };
};
const skAir = (R, o = {}) => skStance(R, { lean: 6, T: 10, thR: 8, snR: -30, thL: 8, snL: -30, anR: 40, anL: 40, fR: 0, fL: 0, ...o });
function skater() {
  const dip = R => skStance(R, { lean: 12, T: 22, ['th' + (R ? 'R' : 'L')]: 40, ['sn' + (R ? 'R' : 'L')]: -22, ['th' + (R ? 'L' : 'R')]: -22, ['sn' + (R ? 'L' : 'R')]: -92 });
  const k = [KW(0, skStance(false), { label: 'Départ : appui sur la jambe gauche, jambe droite derrière, buste penché', slide: true }), KW(0.4, dip(false))];
  const jump = (t, toR, d, label, landLabel) => [
    KW(t, skStance(!toR), { fly: d, label }),
    KW(t + 0.15, skAir(toR, { thR: 14, snR: -50, thL: 14, snL: -50 })),
    KW(t + 0.32, skAir(toR, { thR: 16, snR: -22, thL: 0, snL: -70, anL: 30 })),
    KW(t + 0.44, skStance(toR), { land: true, label: landLabel }),
    KW(t + 0.72, dip(toR)),
  ];
  k.push(...jump(0.8, true, 0.8, 'Sauter de côté : pousser fort sur la jambe gauche', 'Réception sur la jambe droite, la jambe gauche croise derrière'));
  k.push(...jump(1.8, false, -0.8, 'Sauter de l’autre côté, vers le départ', 'Réception sur la jambe gauche, la jambe droite croise derrière'));
  k.push(KW(3.1, skStance(false), { label: 'De retour au départ' }));
  return k;
}

// ------------------------------------------------------------------ plank jacks (transverse)
// Planche haute (bras tendus sous les épaules), les pieds sautent écartés puis serrés ; bassin et mains immobiles.
const PJ_A = 22;
const PJ = { lean: 90 - PJ_A, T: 90 - PJ_A, th: PJ_A - 90, sn: PJ_A - 90, ar: 0, fa: 0, sha: 6, wr: 85, hf: 1, an: 40 + PJ_A, ff: 0, nk: -10, hpa: 0 };
// mains et orteils touchent ensemble quand les jambes sont à PJ_A - 90 - 3 (essai au banc) ; lift = degrés de plus pour décoller les pieds
const PJ0 = { ...PJ, th: PJ_A - 93, sn: PJ_A - 93 };
const pjOpen = (h, lift = 0) => ({ ...PJ0, hpa: h, th: PJ_A - 93 - lift, sn: PJ_A - 93 - lift });
function plankJacks() {
  const k = [KW(0, PJ0, { label: 'Planche : mains sous les épaules, bras tendus, corps aligné', plant: ['handR', 'handL'] }), KW(0.7, PJ0)];
  let t = 0.7;
  for (let i = 0; i < 3; i++) {
    k.push(KW(t + 0.1, pjOpen(6, 4), i === 0 ? { label: 'Sauter : les pieds s’écartent, le bassin ne bouge pas' } : {}));
    k.push(KW(t + 0.2, pjOpen(14, 5)));
    k.push(KW(t + 0.3, pjOpen(26, -2), { ...(i === 0 ? { label: 'Réception pieds écartés, sur les orteils' } : {}) }));
    k.push(KW(t + 0.4, pjOpen(26, -2)));
    k.push(KW(t + 0.5, pjOpen(14, 5)));
    k.push(KW(t + 0.6, pjOpen(6, 4), i === 0 ? { label: 'Sauter : les pieds se serrent' } : {}));
    k.push(KW(t + 0.7, PJ0));
    t += 0.7;
  }
  k.push(KW(t + 0.6, PJ0, { label: 'Retour en planche, pieds serrés' }));
  return k;
}


// ------------------------------------------------------------------ passes rapides de medicine ball, assis à deux (grand droit)
// Assis, genoux fléchis, pieds au sol, buste incliné à 45° et tenu. Le camarade (bloc bleu) est assis à 2 m. Un aller-retour du ballon est montré.
const PS = { ...ST, hpa: 5, lean: -40, T: -45, th: 130, sn: 40, an: 0, ff: 1, nk: 5, sha: 8, wr: 0 };
const PS_CHEST = { ar: 50, fa: 105 };
const PS_PUSH = { ar: 88, fa: 90, T: -38 };
const PS_CATCH = { ar: 84, fa: 88, T: -42 };
const PS_ABS = { ar: 42, fa: 108, T: -60 };
function passesAssis() {
  return [
    KW(0, { ...PS, ...PS_CHEST }, { label: 'Assis, genoux fléchis, buste incliné à 45° et tenu, ballon contre la poitrine' }),
    KW(0.7, { ...PS, ...PS_CHEST }),
    KW(0.95, { ...PS, ...PS_PUSH }, { label: 'Pousser le ballon à deux mains, à hauteur de poitrine' }),
    KW(1.3, { ...PS, ...PS_PUSH, ar: 80, fa: 82, T: -44 }),
    KW(2.15, { ...PS, ...PS_CATCH }, { label: 'Le ballon revient : tendre les bras pour le recevoir' }),
    KW(2.4, { ...PS, ...PS_ABS }, { label: 'Amortir : ramener le ballon vers la poitrine, le buste recule un peu' }),
    KW(2.75, { ...PS, ...PS_CHEST, T: -52 }, { label: 'Renvoyer aussitôt, sans perdre l’inclinaison' }),
    KW(3.2, { ...PS, ...PS_CHEST }),
  ];
}
const MATE = { k: 'box', x0: 1.85, x1: 2.15, z0: -0.25, z1: 0.25, h: 0.8, color: '#2563eb', solid: false }; // pas deco : la caméra cadre aussi le camarade, à 2 m

// ------------------------------------------------------------------ lancer en rotation contre le mur (obliques)
// Debout de profil, mur à gauche : le ballon part de la hanche droite, lancé par la rotation du tronc (pieds fixes).
const MUR_ROT = { k: 'box', x0: -1.4, x1: 1.4, z0: -1.18, z1: -1.08, h: 3.6, color: '#94a3b8', solid: false };
const RT = { ...ST, hpa: 8, lean: 6, T: 10, th: 22, sn: -14, an: 0, ff: 1, nk: 0, sha: 8, wr: 0 };
const RT_MID = { ar: 40, fa: 80, spt: 0 };
const RT_WIND = { ar: 15, fa: 55, spt: -55, T: 12 };
const RT_THROW = { ar: 70, fa: 74, spt: 50 };
function lancerRotation() {
  return [
    KW(0, { ...RT, ...RT_MID }, { label: 'Debout de profil, mur à gauche, ballon à deux mains devant soi' }),
    KW(0.5, { ...RT, ...RT_MID }),
    KW(1.0, { ...RT, ...RT_WIND }, { label: 'Tourner le buste à l’opposé du mur, ballon à la hanche' }),
    KW(1.25, { ...RT, ...RT_WIND }),
    KW(1.6, { ...RT, ...RT_THROW }, { label: 'Tourner vite et lancer le ballon contre le mur' }),
    KW(1.8, { ...RT, ...RT_THROW, ar: 75, fa: 78 }),
    KW(2.5, { ...RT, ...RT_THROW, ar: 62, fa: 70 }, { label: 'Rattraper le ballon en tournant, bras souples' }),
    KW(2.95, { ...RT, ...RT_WIND, spt: -40 }, { label: 'Amortir : ramener le ballon à la hanche, prêt à relancer' }),
    KW(3.4, { ...RT, ...RT_MID }),
  ];
}

// ------------------------------------------------------------------ lancer arrière de medicine ball (lombaires)
// Charnière de hanches dos plat, ballon entre les jambes, puis extension explosive : le ballon part par-dessus la tête, loin derrière.
// Un seul lancer : le ballon retombe au sol derrière et réapparaît dans les mains au début de la boucle.
const LA_ST = { ...ST, hpa: 6, sha: 8, wr: 0 };
const LA_HINGE = { ...LA_ST, lean: 58, T: 62, th: 48, sn: -12, nk: -20, ar: 4, fa: 4, ff: 1 };
function lancerArriere() {
  return [
    KW(0, { ...LA_ST, ar: 20, fa: 25 }, { label: 'Debout, ballon à deux mains devant les cuisses' }),
    KW(0.7, LA_HINGE, { label: 'Charnière de hanches, dos plat : le ballon descend entre les jambes' }),
    KW(1.3, LA_HINGE),
    KW(1.55, { ...LA_ST, lean: 14, T: 18, th: 20, sn: -8, ar: 120, fa: 125, an: 25, ff: 0.4 }, { label: 'Pousser les hanches et se redresser explosivement' }),
    KW(1.75, { ...LA_ST, lean: 0, T: -6, th: 4, sn: -2, ar: 188, fa: 192, an: 45, ff: 0, nk: -8 }, { label: 'Lancer le ballon par-dessus la tête, vers l’arrière' }),
    KW(2.0, { ...LA_ST, lean: 0, T: -8, th: 6, sn: -4, ar: 205, fa: 205, an: 25, ff: 0.5 }),
    KW(2.4, { ...LA_ST, ar: 120, fa: 120 }),
    KW(2.8, { ...LA_ST, ar: 10, fa: 14 }, { label: 'Retour debout' }),
  ];
}
const MUR_LA = { k: 'box', x0: -2.1, x1: -2.0, z0: -1, z1: 1, h: 3.6, color: '#94a3b8', solid: false };

export const DEFS = {
  'plank-jacks': () => ({ keys: plankJacks(), thumb: 1.3 }),
  'passes-medecine-ball-assis': () => ({
    keys: passesAssis(), props: [MATE],
    charges: [{ k: 'ballon', main: '2', vol: { t0: 1.0, tm: 1.55, t1: 2.15, cible: [1.83, 0.55, 0] } }],
    thumb: 1.0,
  }),
  'lancer-rotation-mur': () => ({
    keys: lancerRotation(), props: [MUR_ROT],
    charges: [{ k: 'ballon', main: '2', vol: { t0: 1.62, tm: 1.95, t1: 2.5, cible: [0.2, 1.3, -1.0] } }],
    thumb: 1.0,
  }),
  'lancer-arriere-ballon': () => ({
    keys: lancerArriere(),
    charges: [{ k: 'ballon', main: '2', vol: { t0: 1.76, tm: 2.8, t1: 6, cible: [-1.8, 0.13, 0] } }],
    thumb: 1.2,
  }),
  'sauts-patineur': () => ({ keys: skater(), thumb: 1.2 }),
  'pogo-jumps': () => ({ keys: pogo(), thumb: 1.3 }),
  'sauts-talons-fesses': () => ({ keys: talonsFesses(), thumb: 1.6 }),
  'pont-fessier-explosif': () => ({ keys: pontExplosif(), thumb: 1.2 }),
};
