import { animDef } from '../js/anims/index.js';
import { bakeDef } from '../js/engine/skeleton.js';
const [id, ...ts] = process.argv.slice(2);
const d = animDef(id);
const def = process.env.NOPLANT ? { ...d, keys: d.keys.map(k => { const { plant, ...r } = k; return r; }) } : d;
const b = bakeDef(def);
const f2 = v => v.map(x => (x * 100).toFixed(0)).join(',');
for (const t of ts) {
  const F = b.frames[Math.min(b.frames.length - 1, Math.round(+t * 60))];
  console.log(t, (process.env.KEYS || 'root,shR,elR,wrR,fiR,hpR,knR,anR,toR,heR,bt,nb,head').split(',').map(k => k + '[' + f2(F.P[k]) + ']').join(' '));
}
