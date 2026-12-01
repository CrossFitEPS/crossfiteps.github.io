import { animDef } from '../js/anims/index.js';
import { bake } from '../js/engine/skeleton.js';
const [id, ...ts] = process.argv.slice(2);
const d = animDef(id);
const keys = d.keys.map(k => ({ ...k, plant: [] , t: k.t}));
const b = bake({ keys, props: d.props });
for (const t of ts) {
  const F = b.frames[Math.round(+t * b.fps)]; const P = F.P, c = k => P[k].map(v => (v*100).toFixed(0)).join(',');
  const v = (a, z) => ((P[z][0]-P[a][0])*100).toFixed(0) + ',' + ((P[z][1]-P[a][1])*100).toFixed(0);
  console.log('t=' + t, 'sh>wr', v('shR','wrR'), 'to>sh', v('toR','shR'), 'to', c('toR'), 'wr', c('wrR'), 'sh', c('shR'), 'he', c('heR'));
}
const R={toR:.016,heR:.024,anR:.042,knR:.05,mkR:.045,mtR:.062,fiR:.012,wrR:.028,elR:.036,maR:.04,shR:.055,hpR:.08,root:.1,bt:.085,l1:.095,m1:.095,l2:.1,m2:.105,nb:.075,hj:.06,head:.1};
for (const t of ts) { const P=b.frames[Math.round(+t*b.fps)].P; console.log(t, Object.entries(R).map(([k,r])=>[k,((P[k][1]-r)*100).toFixed(0), (P[k][0]*100).toFixed(0)]).sort((a,b)=>a[1]-b[1]).slice(0,5).join(' | ')); }
