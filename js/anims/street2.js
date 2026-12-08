// Street workout / gymnastique, exercices polyarticulaires proches des gestes de tous les jours (ajoutés le 08/12/2026).
// Charges tenues : `charges` dans la définition (voir js/engine/charges.js).
import { KW } from './pose.js';
import { ST, ALL4 } from './blocks.js';
import { fk, REST } from '../engine/skeleton.js';

// Image clé en angles vus de profil, à partir de la position debout (écart léger des pieds hpa = 5).
const S = (t, o = {}, meta) => KW(t, { ...ST, hpa: 5, ...o }, meta);

// ---- Soulevé de terre avec kettlebell : kettlebell au sol, on s'accroupit dos plat, on se relève, on la repose pareil
const SDT_UP = { ar: 0, fa: 0, sha: 8 };
const SDT_DN = { lean: 45, T: 62, th: 78, sn: -22, ar: 0, fa: 0, sha: 8, nk: -35 };
const SDT_MID = { lean: 30, T: 42, th: 52, sn: -14, ar: 0, fa: 0, sha: 8, nk: -22 };

const souleveTerre = () => ({
  keys: [
    S(0, SDT_DN, { label: 'Accroupi dos plat, fesses en arrière : les deux mains sur la kettlebell posée au sol entre les pieds' }),
    S(0.4, SDT_DN),
    S(0.9, SDT_MID),
    S(1.6, SDT_UP, { label: 'Se relever en poussant dans les jambes : kettlebell bras tendus devant les cuisses' }),
    S(2.1, SDT_UP),
    S(2.7, SDT_MID),
    S(3.4, SDT_DN, { label: 'La reposer pareil : fesses en arrière, dos plat' }),
    S(3.8, SDT_DN),
    S(4.3, SDT_MID),
    S(5.0, SDT_UP),
    S(5.4, SDT_UP),
    S(6.0, SDT_MID),
    S(6.7, SDT_DN, { label: 'La kettlebell est reposée au sol' }),
    S(7.0, SDT_DN),
  ],
  charges: [{ k: 'kettlebell', main: '2', pend: 'bas', sol: true }],
  thumb: 1.5,
});

// ---- Goblet squat : kettlebell contre la poitrine, coudes vers le bas
const GB_UP = { ar: 12, fa: 135, sha: 8, wr: 0 };
const GB_DN = { lean: 28, T: 40, th: 100, sn: -30, ar: 12, fa: 135, sha: 8, nk: -12 };
const gobletSquat = () => ({
  keys: [
    S(0, GB_UP, { label: 'Debout, kettlebell tenue contre la poitrine par les cornes, coudes vers le bas' }),
    S(0.5, GB_UP),
    S(1.6, GB_DN, { label: 'Descendre : cuisses parallèles au sol, dos droit, coudes entre les genoux' }),
    S(2.0, GB_DN),
    S(3.1, GB_UP, { label: 'Pousser dans les talons et se relever' }),
    S(3.5, GB_UP),
    S(4.6, GB_DN, { label: 'Deuxième répétition' }),
    S(5.0, GB_DN),
    S(6.1, GB_UP, { label: 'Debout, jambes tendues' }),
    S(6.5, GB_UP),
  ],
  charges: [{ k: 'kettlebell', main: '2', pend: 'bas' }],
  thumb: 1.3,
});

// ---- Kettlebell swing : charnière de hanche, extension explosive, la kettlebell monte bras tendus à hauteur des épaules
const SW_UP = { ar: 4, fa: 4, sha: 8 };
const SW_DN = { lean: 38, T: 52, th: 72, sn: -10, ar: -8, fa: -8, sha: 8, nk: -30 };
const SW_TOP = { ar: 88, fa: 88, sha: 8 };
const SW_MID = { lean: 8, T: 12, th: 20, sn: -4, ar: 50, fa: 50, sha: 8 };
const swing = () => ({
  keys: [
    S(0, SW_UP, { label: 'Debout, pieds largeur d’épaules, kettlebell tenue à deux mains devant les cuisses' }),
    S(0.4, SW_UP),
    S(1.0, SW_DN, { label: 'Charnière de hanche : fesses en arrière, dos plat, kettlebell entre les cuisses' }),
    S(1.15, SW_DN),
    S(1.5, SW_MID),
    S(1.75, { ...SW_UP, ...SW_TOP }, { label: 'Pousser les hanches vers l’avant : la kettlebell monte bras tendus' }),
    S(1.9, { ...SW_UP, ...SW_TOP }),
    S(2.4, SW_DN, { label: 'Elle redescend entre les jambes' }),
    S(2.5, SW_DN),
    S(2.9, SW_MID),
    S(3.15, { ...SW_UP, ...SW_TOP }),
    S(3.3, { ...SW_UP, ...SW_TOP }),
    S(3.8, SW_DN),
    S(3.9, SW_DN),
    S(4.3, SW_MID),
    S(4.55, { ...SW_UP, ...SW_TOP }),
    S(4.7, { ...SW_UP, ...SW_TOP }),
    S(5.3, SW_UP, { label: 'Debout, la kettlebell revient devant les cuisses' }),
    S(5.7, SW_UP),
  ],
  charges: [{ k: 'kettlebell', main: '2', pend: 'bras' }],
  thumb: 1.5,
});

// ---- Wall ball : squat face au mur, le ballon part vers la cible en remontant
const MUR = { k: 'box', x0: 0.7, x1: 0.8, z0: -1.1, z1: 1.1, h: 3.6, color: '#94a3b8', solid: false };
const WB_UP = { ar: 28, fa: 105, sha: 10, wr: 0 };
const WB_DN = { lean: 28, T: 40, th: 108, sn: -34, ar: 28, fa: 105, sha: 10, nk: -8 };
const WB_TOP = { ar: 150, fa: 155, sha: 10, an: 30, ff: 0.5 };
const WB_CATCH = { ar: 55, fa: 100, sha: 10 };
const wallBall = () => ({
  keys: [
    S(0, WB_UP, { label: 'Face au mur, ballon tenu contre la poitrine' }),
    S(0.4, WB_UP),
    S(1.2, WB_DN, { label: 'Squat : cuisses parallèles au sol, ballon contre la poitrine' }),
    S(1.4, WB_DN),
    S(2.0, { lean: 4, T: 6, th: 40, sn: -10, ar: 100, fa: 110, sha: 10 }),
    S(2.25, { ...WB_TOP }, { label: 'Se relever vite en poussant le ballon vers la cible' }),
    S(2.35, { ...WB_TOP }),
    S(3.0, { ...WB_DN, ...WB_CATCH, lean: 20, T: 30, th: 85, sn: -20 }, { label: 'Rattraper le ballon et s’accroupir tout de suite' }),
    S(3.15, WB_DN),
    S(3.5, WB_DN),
    S(4.9, { ...WB_UP }, { label: 'Se relever, ballon contre la poitrine' }),
    S(5.5, { ...WB_UP }),
  ],
  props: [MUR],
  charges: [{ k: 'ballon', main: '2', vol: { t0: 2.3, tm: 2.65, t1: 3.0, cible: [0.57, 2.7, 0] } }],
  thumb: 1.5,
});


// ---- Marche du fermier : un haltère lourd dans chaque main, bras tendus, buste droit, 4 pas
// Pas de marche « posée » : le moteur garde le pied d’appui immobile et le corps avance tout seul.
const FM = { ar: 0, fa: 0, sha: 8, T: 1, lean: 1 };
const autre = s => (s === 'R' ? 'L' : 'R');
// pied avant posé sur le talon (jambe tendue), pied arrière sur la pointe (genou un peu fléchi)
const fermAvant = S0 => ({ ...FM, ['th' + S0]: 22, ['sn' + S0]: 22, ['an' + S0]: -10, ['f' + S0]: 0.4,
  ['th' + autre(S0)]: -20, ['sn' + autre(S0)]: -36, ['an' + autre(S0)]: 40, ['f' + autre(S0)]: 0.3 });
// jambe d’appui verticale, l’autre jambe passe devant, genou fléchi, pied décollé
const fermPasse = S0 => ({ ...FM, ['th' + S0]: 26, ['sn' + S0]: -62, ['an' + S0]: 0, ['f' + S0]: 0,
  ['th' + autre(S0)]: 0, ['sn' + autre(S0)]: 0, ['an' + autre(S0)]: 0, ['f' + autre(S0)]: 1 });
// la jambe qui passe se tend devant, juste avant de se poser
const fermAvance = S0 => ({ ...FM, ['th' + S0]: 28, ['sn' + S0]: 8, ['an' + S0]: -8, ['f' + S0]: 0,
  ['th' + autre(S0)]: -8, ['sn' + autre(S0)]: -8, ['an' + autre(S0)]: 20, ['f' + autre(S0)]: 0.6 });
// Déplacement piloté : x du bassin tel que la cheville d’appui reste fixe (aucun glissement du pied d’appui).
const relPt = (pose, name) => fk({ ...REST, ...KW(0, pose).c }, [0, 1, 0], {}).P[name];
function marcheFermierKeys() {
  const other = s => (s === 'R' ? 'L' : 'R');
  const X = { R: relPt({ ...ST, ...FM }, 'toR')[0], L: relPt({ ...ST, ...FM }, 'toL')[0] };
  const keys = [];
  // [temps, pose, jambe d’appui, jambe qui se pose (ou null), étiquette]
  const plan = [
    [0, FM, 'R', null, 'Debout, un haltère lourd dans chaque main, bras tendus, buste droit, épaules basses'],
    [0.4, FM, 'R', null],
    [0.75, fermPasse('R'), 'L', null],
    [1.0, fermAvance('R'), 'L', null],
    [1.15, fermAvant('R'), 'L', 'R', 'Marcher : petits pas réguliers, le buste ne bouge pas'],
    [1.5, fermPasse('L'), 'R', null],
    [1.75, fermAvance('L'), 'R', null],
    [1.9, fermAvant('L'), 'R', 'L'],
    [2.25, fermPasse('R'), 'L', null],
    [2.5, fermAvance('R'), 'L', null],
    [2.65, fermAvant('R'), 'L', 'R'],
    [3.0, fermPasse('L'), 'R', null],
    [3.25, fermAvance('L'), 'R', null],
    [3.4, fermAvant('L'), 'R', 'L'],
    [3.8, fermPasse('R'), 'L', null],
    [4.2, FM, 'L', 'R', 'S’arrêter, debout, haltères le long du corps'],
    [4.7, FM, 'L', null],
  ];
  for (const [t, pose, st, land, label] of plan) {
    const full = { ...ST, hpa: 5, ...pose };
    const x = X[st] - relPt(full, 'to' + st)[0];
    if (land) X[land] = x + relPt(full, 'to' + land)[0];
    keys.push(KW(t, { ...full, x }, { ...(label ? { label } : {}), ...(t === 0 ? { drive: true } : {}) }));
  }
  return keys;
}
const marcheFermier = () => ({
  keys: marcheFermierKeys(),
  charges: [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }],
  thumb: 1.8,
});

// ---- Se relever du sol sans les mains : assis en tailleur, bras devant pour l’équilibre
const GS_SIT = { lean: 0, T: 4, th: 150, sn: 0, ar: 60, fa: 70, sha: 8, nk: 0, ff: 1, an: 0 };
const GS_FWD = { lean: 14, T: 32, th: 98, sn: -48, ar: 75, fa: 80, sha: 8, nk: -10, ff: 1, an: 0 };
const GS_CRO = { lean: 30, T: 48, th: 112, sn: -38, ar: 85, fa: 90, sha: 8, nk: -20, ff: 1, an: 0 };
const GS_MID = { lean: 18, T: 30, th: 72, sn: -16, ar: 85, fa: 90, sha: 8, nk: -10, ff: 1, an: 0 };
const GS_UP = { lean: 0, T: 0, th: 0, sn: 0, ar: 80, fa: 85, sha: 8, nk: 0, ff: 1, an: 0 };
const seRelever = () => ({
  keys: [
    S(0, GS_SIT, { label: 'Assis au sol, genoux fléchis, pieds à plat, bras devant' }),
    S(0.5, GS_SIT),
    S(1.2, GS_FWD, { label: 'Pencher le buste vers l’avant, le poids passe sur les pieds' }),
    S(1.8, GS_CRO, { label: 'Accroupi, pieds à plat : pousser dans les jambes' }),
    S(2.4, GS_MID, { label: 'Se relever sans poser les mains, bras devant pour l’équilibre' }),
    S(3.0, GS_UP, { label: 'Debout' }),
    S(3.5, GS_UP),
    S(4.1, GS_MID),
    S(4.7, GS_CRO, { label: 'Redescendre en contrôlant, sans se laisser tomber' }),
    S(5.3, GS_FWD),
    S(6.0, GS_SIT, { label: 'Assis au sol, genoux fléchis' }),
    S(6.5, GS_SIT),
  ],
  thumb: 1.5,
});

// ---- Marche de l’ours : à quatre pattes, genoux décollés, main droite + pied gauche puis main gauche + pied droit
// Chaque demi-pas dure PH s : une paire (main + pied opposé) reste posée, l’autre avance ; le bassin avance de PAS m (déplacement piloté).
const PH = 0.6, PAS = 0.2;
const BEAR = { lean: 88, T: 88, nk: -45, sha: 0, wr: 82, hf: 1, ff: 0, an: 40, hpa: 6 };
// avance en retard : d’abord on décolle la main / le pied, ensuite on l’avance
const retard = u => { const v = Math.max(0, Math.min(1, (u - 0.2) / 0.8)); return v * v * (3 - 2 * v); };
const bearArm = (S, swing, u) => {
  const ar = swing ? -16.5 + 27.5 * retard(u) : 6 - 22.5 * u;
  const l = swing ? Math.sqrt(Math.sin(Math.PI * u)) : 0;
  return { ['ar' + S]: ar, ['fa' + S]: ar + 75 * l, ['wr' + S]: 82 + 20 * l, ['h' + S]: 1 - Math.min(1, l * 3) };
};
const bearLeg = (S, swing, u) => ({
  ['th' + S]: swing ? -20 + 33 * retard(u) : 7.5 - 27.5 * u,
  ['sn' + S]: -88 - (swing ? 50 * Math.sqrt(Math.sin(Math.PI * u)) : 0),
});
function marcheOursKeys() {
  const keys = [];
  const T0 = 0.5;
  // phase p, fraction u : main et pied qui avancent = (R, L) si p pair, (L, R) sinon
  const pose = (p, u, uSt = u) => {
    const h = p % 2 === 0 ? 'R' : 'L', f = autre(h);
    return {
      ...BEAR, x: PAS * (p + u),
      ...bearArm(h, true, u), ...bearArm(autre(h), false, uSt),
      ...bearLeg(f, true, u), ...bearLeg(h, false, uSt),
    };
  };
  keys.push(KW(0, pose(0, 0), { plant: ALL4, drive: true, label: 'À quatre pattes, mains sous les épaules, genoux décollés du sol, dos plat' }));
  keys.push(KW(T0, pose(0, 0), { plant: ALL4 }));
  const stance = p => (p % 2 === 0 ? ['hand' + autre('R'), 'foot' + 'R'] : ['hand' + autre('L'), 'foot' + 'L']);
  for (let p = 0; p < 4; p++) {
    const t = T0 + PH * p;
    const lab = p === 0 ? 'Avancer la main droite et le pied gauche en même temps' : p === 1 ? 'Puis la main gauche et le pied droit' : undefined;
    if (p > 0) keys.push(KW(t, pose(p, 0), { plant: stance(p), ...(lab ? { label: lab } : {}) }));
    else keys[1] = KW(t, pose(0, 0), { plant: stance(0), label: lab });
    keys.push(KW(t + PH * 0.12, pose(p, 0.12), { plant: stance(p) }));
    keys.push(KW(t + PH * 0.3, pose(p, 0.3), { plant: stance(p) }));
    keys.push(KW(t + PH * 0.55, pose(p, 0.55), { plant: stance(p) }));
    keys.push(KW(t + PH * 0.8, pose(p, 1, 0.8), { plant: ALL4 }));
  }
  keys.push(KW(T0 + PH * 4, pose(4, 0), { plant: ALL4, label: 'Dos plat, bassin bas, on garde le rythme' }));
  keys.push(KW(T0 + PH * 4 + 0.5, pose(4, 0), { plant: ALL4 }));
  return keys;
}
const marcheOurs = () => ({ keys: marcheOursKeys(), thumb: 2.0 });

export const DEFS = {
  'marche-ours': marcheOurs,
  'marche-fermier': marcheFermier,
  'se-relever-sol': seRelever,
  'souleve-terre-kettlebell': souleveTerre,
  'goblet-squat': gobletSquat,
  'kettlebell-swing': swing,
  'wall-ball': wallBall,
};
