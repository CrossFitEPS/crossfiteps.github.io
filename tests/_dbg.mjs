import { animDef } from '../js/anims/index.js';
import { bakeDef } from '../js/engine/skeleton.js';
const [id, ...ts] = process.argv.slice(2);
const b = bakeDef(animDef(id));
const f0 = b.phases.map(p=>p.t);
for (const t of (ts.length ? ts : b.phases.map(p => p.t))) {
  const F = b.frames[Math.min(b.frames.length-1, Math.round(+t * b.fps))];
  const P = F.P, c = k => P[k].map(v => (v*100).toFixed(0)).join(',');
  const v = (a, z) => ((P[z][0]-P[a][0])*100).toFixed(0) + ',' + ((P[z][1]-P[a][1])*100).toFixed(0);
  console.log('t=' + (+t).toFixed(2), 'sh', c('shR'), 'sh>wr', v('shR','wrR'), 'nb', c('nb'), 'hip', c('hpR'), 'kn', c('knR'), 'to', c('toR'), 'he', c('heR'), 'head', c('head'));
}
