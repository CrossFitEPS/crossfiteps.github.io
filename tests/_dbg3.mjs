import { animDef } from '../js/anims/index.js';
import { bakeDef, surfaceAt } from '../js/engine/skeleton.js';
const [id, ...ts] = process.argv.slice(2);
const b = bakeDef(animDef(id));
const R={toR:.016,heR:.024,anR:.042,knR:.05,mkR:.045,mtR:.062,fiR:.012,wrR:.028,elR:.036,maR:.04,shR:.055,hpR:.08,root:.1,bt:.085,l1:.095,m1:.095,l2:.1,m2:.105,nb:.075,hj:.06,head:.1};
for (const t of ts) { const P=b.frames[Math.round(+t*b.fps)].P; console.log(t, Object.entries(R).map(([k,r])=>[k,((P[k][1]-r-surfaceAt(b.props,P[k][0],P[k][2]))*100).toFixed(0), (P[k][0]*100).toFixed(0)]).sort((a,b)=>a[1]-b[1]).slice(0,6).join(' | ')); }
