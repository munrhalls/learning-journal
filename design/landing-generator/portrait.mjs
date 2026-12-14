import fs from 'fs';
import {arrows,read,blocks,assemble,diag,mapPts,PUB} from './retarget.mjs';
import {mobileSpines,mapFrag,bz,sub} from './kit.mjs';
const trimArc=(P,px)=>{if(!px)return P;let acc=0,pr=P[0],tt=1;for(let i=1;i<=400;i++){const p=bz(P,i/400);acc+=Math.hypot(p[0]-pr[0],p[1]-pr[1]);pr=p;if(acc>=px){tt=i/400;break;}}return sub(P,tt);};
const base=read('index.html'),B=blocks(base),{C,D}=mobileSpines();
const T={tab:{f:'tab-index.html',w:600,h:960,su:12/6.5,trimD:14},desk:{f:'desk-index.html',w:720,h:1280,su:12/6.5}};
const only=process.argv[2];
for(const [k,t] of Object.entries(T)){ if(only&&only!==k)continue;
  const sx=t.w/280,sy=t.h/380,M=diag(sx,sy);
  const html=fs.readFileSync(process.argv[3]?process.argv[3]+t.f:'/tmp/claude-1000/s/977952199733/scratchpad/orig/'+t.f,'utf8');
  const a=arrows(html,mapPts(C,M),trimArc(mapPts(D,M),t.trimD),t.su,k);
  console.log(k,JSON.stringify(a.ic),JSON.stringify(a.id));
  const out=assemble(html,{arrowSvg:a.svg,journey:mapFrag(B.journey,M,t.su),horn:mapFrag(B.horn,M,t.su),post:mapFrag(B.post,M,t.su)});
  fs.writeFileSync('/home/jan/work/projects/learning-journal/public/'+t.f,out);
}
