// Renforcement musculaire, bas du corps et dos, exercices ajoutés le 08/12/2026 : un muscle ciblé par exercice.
// Charges tenues : `charges` dans la définition (voir js/engine/charges.js). Modèle : js/anims/renfo2.js.
import { KW } from './pose.js';
import { ST } from './blocks.js';
import { repetitions } from './renfo2.js';

const DEBOUT = { ...ST, hpa: 6, sha: 8 };
const HANDS = ['handR', 'handL'];
const facile = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
const HALT = [{ k: 'haltere', main: 'R' }, { k: 'haltere', main: 'L' }];

// ---- Soulevé de terre roumain : jambes presque tendues, les fesses partent en arrière, dos plat, haltères le long des jambes
const RDL_UP = { ...DEBOUT, ar: 2, fa: 6 };
const RDL_DN = { ...DEBOUT, lean: 66, T: 66, th: 20, sn: 2, nk: -22, ar: -10, fa: -10, sha: 6 };
const souleveRoumain = () => ({
  keys: repetitions(RDL_UP, RDL_DN, {
    aller: 1.2, retour: 1.1, pauseB: 0.3,
    labels: {
      depart: 'Debout, un haltère dans chaque main devant les cuisses, genoux à peine fléchis',
      aller: 'Pousser les fesses en arrière, dos plat : les haltères glissent le long des jambes jusqu’à mi-tibia',
      retour: 'Remonter en serrant les fesses, jusqu’à être bien droit',
    },
  }),
  charges: HALT,
  thumb: 1.5,
});

// ---- Nordic curl : à genoux, chevilles tenues, le corps reste droit des genoux à la tête et bascule vers l’avant
const nordic = () => {
  const arms = a => Math.max(0, 90 - a * 1.45);
  const P = (a, o = {}) => ({ ...ST, hpa: 4, T: a, lean: a, th: -a, sn: -90, an: 80, ff: 0, nk: 0, ar: arms(a), fa: arms(a), sha: 6, wr: Math.min(85, Math.max(0, (a - 30) * 3.5)), ...o });
  const keys = [KW(0, P(0), { label: 'À genoux sur un tapis, corps droit des genoux à la tête, chevilles tenues' }), KW(0.5, P(0))];
  // chute contrôlée : le corps reste droit, de plus en plus vite à mesure qu’il bascule
  const chute = [[1.4, 12], [2.3, 26], [3.1, 42], [3.7, 54]];
  chute.forEach(([t, a], i) => keys.push(KW(t, P(a, a > 50 ? { hf: 1 } : {}), i === 0 ? { label: 'Basculer lentement vers l’avant, corps toujours droit' } : a > 50 ? { label: 'Se rattraper sur les mains', plant: HANDS } : {})));
  keys.push(KW(4.1, P(62, { ar: 0, fa: 0, hf: 1 })));
  keys.push(KW(4.7, P(78, { ar: 0, fa: 0, hf: 1 }), { label: 'Poitrine près du sol (comme une pompe)' }));
  keys.push(KW(5.0, P(78, { ar: 0, fa: 0, hf: 1 })));
  keys.push(KW(5.7, P(62, { ar: 0, fa: 0, hf: 1 }), { label: 'Repousser avec les bras' }));
  keys.push(KW(6.2, P(46, { ar: 30, fa: 30, hf: 0 }), { plant: [] }));
  keys.push(KW(7.2, P(20, { ar: 60, fa: 60 }), { label: 'Revenir à genoux en contractant les ischio-jambiers' }));
  keys.push(KW(8.0, P(0, { ar: 20, fa: 20 })));
  keys.push(KW(8.4, P(0, { ar: 20, fa: 20 })));
  return {
    keys,
    // le camarade : un boudin posé sur les chevilles (couleur différente), décoratif
    props: [{ k: 'box', at: 0, ref: 'anR', dx: 0, x0: -0.09, x1: 0.09, z0: -0.3, z1: 0.3, h: 0.1, y0: 0.1, color: '#2563eb', solid: false, deco: true, souple: true }],
    thumb: 1.5,
  };
};

// ---- Abduction de hanche couché sur le côté : tête sur le bras du dessous, la jambe du dessus monte à 40° sans tourner
const COTE = { ...ST, yaw: 90, lean: 90, T: 90, th: -90, sn: -90, hpa: 0, nk: 0, an: 10, ff: 0, shR: [170, 10, 0], elR: 20, shL: [30, 35, 0], elL: 115 };
const abduction = () => ({
  keys: repetitions({ ...COTE, hpaL: -2 }, { ...COTE, hpaL: -40 }, {
    aller: 1.0, retour: 1.3, pauseB: 0.3,
    labels: {
      depart: 'Couché sur le côté, tête sur le bras, jambes tendues dans l’alignement du corps',
      aller: 'Lever la jambe du dessus à environ 40°, pointe du pied vers l’avant',
      retour: 'Redescendre lentement, sans poser la jambe',
    },
  }),
  thumb: 1.5,
});

// ---- Mollets sur une marche, une jambe : talon dans le vide, une main au mur
const MARCHE_H = 0.18;
const mollets = () => {
  const base = { ...DEBOUT, thL: -8, snL: -98, anL: 40, fL: 0, arR: 78, faR: 70, arL: 2, faL: 6 };
  const bas = { ...base, anR: -18, fR: 0 };
  const haut = { ...base, anR: 66, fR: 0 };
  return {
    keys: repetitions(bas, haut, {
      aller: 1.0, retour: 1.2, pauseB: 0.4, pauseA: 0.4,
      labels: {
        depart: 'Debout sur une jambe, avant du pied sur la marche, talon dans le vide, une main au mur',
        aller: 'Monter sur la pointe du pied le plus haut possible',
        retour: 'Redescendre lentement : le talon passe sous le niveau de la marche',
      },
    }).map((k, i) => (i === 0 ? { ...k, plant: ['handR'] } : k)),
    props: [
      { k: 'box', at: 0, ref: 'toR', dx: 0, x0: -0.1, x1: 0.35, z0: -0.25, z1: 0.25, h: MARCHE_H, color: '#b45309' },
      { k: 'box', at: 0, ref: 'fiR', dx: 0.04, x0: 0, x1: 0.15, z0: -0.35, z1: 0.35, h: 1.6, color: '#64748b', solid: false, wall: true },
    ],
    pinAir: ['handR'],
    thumb: 1.5,
  };
};

// ---- Extension du dos sur un banc : bassin au bord, buste dans le vide, jambes tenues ; on remonte jusqu’à l’alignement
const BANC_Y = 0.45;
const lombaires = () => {
  const P = a => ({ ...ST, hpa: 4, T: a, lean: a, th: -90, sn: -90, an: 80, ff: 0, nk: 0, ar: 6 - a, fa: 6 - a, sha: 10 });
  const bas = P(124), haut = P(92);
  return {
    keys: repetitions(bas, haut, {
      aller: 1.3, retour: 1.5, pauseB: 0.3,
      labels: {
        depart: 'Allongé sur le ventre, bassin au bord du banc, buste vers le sol, chevilles tenues',
        aller: 'Remonter le buste jusqu’à l’alignement avec les jambes (pas plus haut)',
        retour: 'Redescendre lentement, dos plat',
      },
    }),
    lift: [[0, BANC_Y + 0.065], [10, BANC_Y + 0.065]],
    props: [
      { k: 'box', x0: -1.4, x1: -0.08, z0: -0.25, z1: 0.25, h: BANC_Y, color: '#b45309', solid: false, deco: true },
      { k: 'box', x0: -0.95, x1: -0.72, z0: -0.3, z1: 0.3, h: 0.1, y0: BANC_Y + 0.1, color: '#2563eb', solid: false, deco: true, souple: true },
    ],
    thumb: 1.5,
  };
};

export const DEFS = {
  'souleve-terre-roumain': souleveRoumain,
  'nordic-curl': nordic,
  'abduction-hanche': abduction,
  'mollets-marche': mollets,
  'extension-dos-banc': lombaires,
};
