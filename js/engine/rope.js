// Corde à sauter : une courbe entre les deux mains qui tourne autour du corps.
// Dans une animation : rope: [[t, angle], …] (angle en degrés, interpolé en ligne droite entre deux clés)
//   0 = sous les pieds, 90 = derrière le dos, 180 = au-dessus de la tête, 270 = devant. 360 = de nouveau sous les pieds.
//   Une corde « vers l'avant » a donc un angle qui augmente ; un double saut ajoute 720° pendant un saut.

/** Angle de la corde (degrés) à l'instant t. */
export function ropeAngle(rope, t) {
  if (!rope || !rope.length) return 0;
  if (t <= rope[0][0]) return rope[0][1];
  for (let i = 0; i < rope.length - 1; i++) {
    const [t0, a0] = rope[i], [t1, a1] = rope[i + 1];
    if (t <= t1) return a0 + (a1 - a0) * (t - t0) / (t1 - t0 || 1);
  }
  return rope[rope.length - 1][1];
}

/** Points 3D de la corde pour une image (P = positions du squelette), ou null s'il n'y a pas de corde. */
export function ropePoints(P, rope, t, n = 28) {
  if (!rope) return null;
  const a = (ropeAngle(rope, t) * Math.PI) / 180;
  const R = P.wrR, L = P.wrL;
  // avant du corps : direction horizontale des orteils (moyenne des deux pieds)
  let fx = (P.toR[0] - P.anR[0]) + (P.toL[0] - P.anL[0]), fz = (P.toR[2] - P.anR[2]) + (P.toL[2] - P.anL[2]);
  const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  const cy = (R[1] + L[1]) / 2;
  const down = Math.cos(a) > 0;
  // rayon vertical : jusqu'au sol en bas (la corde frôle le sol), un peu au-dessus de la tête en haut ; rayon horizontal plus court
  const ry = down ? cy - 0.01 : 1.05, rx = 0.62;
  const ox = -fx * Math.sin(a) * rx, oz = -fz * Math.sin(a) * rx, oy = -Math.cos(a) * ry;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const b = Math.pow(Math.sin(Math.PI * s), 0.55);
    pts.push([R[0] + (L[0] - R[0]) * s + ox * b, R[1] + (L[1] - R[1]) * s + oy * b, R[2] + (L[2] - R[2]) * s + oz * b]);
  }
  return pts;
}
