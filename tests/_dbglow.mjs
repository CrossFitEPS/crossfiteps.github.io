import { animDef } from '../js/anims/index.js';
import { bakeDef } from '../js/engine/skeleton.js';
const [id, ...ts] = process.argv.slice(2);
const b = bakeDef(animDef(id));
const R = { toR: .016, heR: .024, anR: .042, knR: .05, mkR: .045, mtR: .062, fiR: .012, wrR: .028, elR: .036, maR: .04, shR: .055, hpR: .08, root: .1, bt: .085, l1: .095, l2: .1, nb: .075, head: .1 };
for (const t of ts) {
  const F = b.frames[Math.round(+t * 60)];
  const rows = Object.entries(R).map(([k, r]) => [k, ((F.P[k][1] - r) * 100).toFixed(1)]).sort((a, c) => a[1] - c[1]).slice(0, 6);
  console.log(t, rows.map(r => r.join(':')).join('  '));
}
