// Charges tenues dans les mains : haltère, kettlebell, medicine ball (demande de Gabin 08/12/2026 : exercices avec charges).
// Dans une définition d'animation :
//   charges: [{ k: 'haltere' | 'kettlebell' | 'ballon', main: 'R' | 'L' | '2', axe?: 'cote' | 'avant' | 'avantbras', pend?: 'bras' | 'bas', vol?: { t0, tm, t1, cible: [x, y, z] }, sol?: [x, z] }]
//   - main '2' = tenue à deux mains (au milieu des deux paumes) ; 'R' / 'L' = une main ;
//   - kettlebell : la boule pend sous la poignée, dans l'axe des bras (pend: 'bras', swing) ou à la verticale (pend: 'bas', goblet, soulevé de terre) ;
//   - vol (medicine ball lancé, wall ball) : lâché à t0, touche la cible à tm, rattrapé à t1 (trajets paraboliques) ;
//   - sol: [x, z] = posée au sol à cet endroit tant que les mains sont plus hautes (pas utilisé si absent).
// Le calcul se fait une fois après la cuisson (`poserCharges`) : chaque image reçoit `obj` = [{ k, c: centre, ax: axe, up: haut, r }].

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const TAILLE = { haltere: 0.045, kettlebell: 0.1, ballon: 0.13 }; // rayon (m) de la tête d'haltère / de la boule / du ballon

/** Paume : un peu au-delà du poignet, vers les doigts. */
const paume = (P, S) => lerp(P['wr' + S], P['fi' + S], 0.45);
/** Axe gauche → droite du corps (des épaules). */
const cote = P => norm(sub(P.shR, P.shL));

function uneCharge(P, ch) {
  const r = TAILLE[ch.k] ?? 0.05;
  if (ch.k === 'haltere') {
    const S = ch.main === 'L' ? 'L' : 'R';
    // axe de l'haltère : gauche-droite (défaut, paumes vers l'avant ou vers le haut), vers l'avant (prise neutre, élévations latérales)
    // ou dans l'axe de l'avant-bras (haltère tenu debout par une tête à deux mains, extension derrière la nuque)
    const fa = norm(sub(P['wr' + S], P['el' + S]));
    let ax = cote(P);
    if (ch.axe === 'avantbras') ax = fa;
    else if (ch.axe === 'avant') { const v = sub(P['to' + S], P['he' + S]); ax = norm([v[0], 0, v[2]]); }
    // tenu debout dans l'axe de l'avant-bras : l'haltère dépasse des mains (une tête dans les paumes, l'autre plus loin)
    return { k: 'haltere', c: ch.axe === 'avantbras' ? add(paume(P, S), scl(fa, 0.08)) : paume(P, S), ax, up: fa, r };
  }
  const prise = ch.main === '2' ? lerp(paume(P, 'R'), paume(P, 'L'), 0.5) : paume(P, ch.main === 'L' ? 'L' : 'R');
  if (ch.k === 'kettlebell') {
    let d;
    if (ch.pend === 'bras') {
      const epaules = lerp(P.shR, P.shL, 0.5);
      d = norm(sub(prise, epaules));
    } else d = [0, -1, 0];
    return { k: 'kettlebell', c: add(prise, scl(d, r + 0.035)), prise, ax: cote(P), up: scl(d, -1), r };
  }
  // ballon tenu à deux mains : entre les paumes, un peu devant
  return { k: 'ballon', c: prise, ax: cote(P), up: [0, 1, 0], r };
}

/** Parabole de a vers b en temps T (s), avec la gravité. */
function parabole(a, b, u, T) {
  const p = lerp(a, b, u);
  p[1] += 0.5 * 9.81 * T * T * u * (1 - u);
  return p;
}

/** Ajoute `obj` à chaque image cuite (baked.frames), d'après def.charges. */
export function poserCharges(baked, charges) {
  if (!charges || !charges.length) return;
  const F = baked.frames, fps = baked.fps;
  const at = t => F[Math.max(0, Math.min(F.length - 1, Math.round(t * fps)))];
  charges.forEach((ch, i) => {
    let lache = null, cible = null, rattrape = null;
    if (ch.vol) {
      lache = uneCharge(at(ch.vol.t0).P, ch).c;
      rattrape = uneCharge(at(ch.vol.t1).P, ch).c;
      cible = ch.vol.cible;
    }
    for (const f of F) {
      const o = uneCharge(f.P, ch);
      if (ch.vol && f.t > ch.vol.t0 && f.t < ch.vol.t1) {
        const { t0, tm, t1 } = ch.vol;
        o.c = f.t <= tm ? parabole(lache, cible, (f.t - t0) / (tm - t0), tm - t0) : parabole(cible, rattrape, (f.t - tm) / (t1 - tm), t1 - tm);
      }
      if (ch.sol && o.c[1] - (o.k === 'kettlebell' ? o.r + 0.02 : o.r) < 0) o.c[1] = o.k === 'kettlebell' ? o.r + 0.02 : o.r;
      (f.obj || (f.obj = []))[i] = o;
    }
  });
}

/** Charges interpolées entre deux images (lecteur au ralenti). */
export function lerpObj(A, B, u) {
  if (!A || !B) return A || B;
  return A.map((a, i) => {
    const b = B[i];
    if (!b) return a;
    return { ...a, c: lerp(a.c, b.c, u), ax: norm(lerp(a.ax, b.ax, u)), up: norm(lerp(a.up, b.up, u)), prise: a.prise && b.prise ? lerp(a.prise, b.prise, u) : a.prise };
  });
}
