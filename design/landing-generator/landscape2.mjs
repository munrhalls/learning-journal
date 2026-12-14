import fs from 'fs';
import {arrows,read,blocks,assemble,diag,mapPts} from './retarget.mjs';
import {mapFrag,bz,sub} from './kit.mjs';
const ORIG='/tmp/claude-1000/s/977952199733/scratchpad/orig/';
const base=read('land-index.html'),B=blocks(base);
const Cp=[[322,30],[296,21],[256,25],[200,43]],Dp=[[72,232],[108,246],[152,242],[192,212]];
const T={tabl:{f:'tabl-index.html',w:960,h:600,su:12/6.5},deskl:{f:'deskl-index.html',w:1280,h:720,su:14/6.5},deskxl:{f:'deskxl-index.html',w:1920,h:1080,su:20/6.5}};
const opt=JSON.parse(process.env.OPT||'{}');
for(const [k,t] of Object.entries(T)){ if(process.argv[2]&&process.argv[2]!==k)continue;
  const M=diag(t.w/380,t.h/280),html=fs.readFileSync(ORIG+t.f,'utf8');
  const o=opt[k]||{};const su=t.su*(o.su||1);
  const a=arrows(html,mapPts(Cp,M),mapPts(Dp,M),su,k);
  console.log(k,JSON.stringify(a.ic),JSON.stringify(a.id));
  fs.writeFileSync('/home/jan/work/projects/learning-journal/public/'+t.f,assemble(html,{arrowSvg:a.svg,journey:mapFrag(B.journey,M,su),horn:mapFrag(B.horn,M,su),post:mapFrag(B.post,M,su)}));
}
