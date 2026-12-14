import fs from 'fs';
import {arrows,read,blocks,assemble,PUB} from './retarget.mjs';
import {blackSide,mapFrag,f2} from './kit.mjs';
const ORIG='/tmp/claude-1000/s/977952199733/scratchpad/orig/';
const html=fs.readFileSync(ORIG+'land-index.html','utf8');
const {seam}=blackSide(html);                // polyline, bottom end -> top end
const cum=[0];for(let i=1;i<seam.length;i++)cum.push(cum[i-1]+Math.hypot(seam[i][0]-seam[i-1][0],seam[i][1]-seam[i-1][1]));
const atArc=s=>{const i=cum.findIndex(c=>c>=s);return seam[Math.max(i,0)];};
const atY=y=>seam.reduce((b,p)=>Math.abs(p[1]-y)<Math.abs(b[1]-y)?p:b);
// affine from three point pairs
function affine(P,Q){const [[x1,y1],[x2,y2],[x3,y3]]=P;const det=x1*(y2-y3)+x2*(y3-y1)+x3*(y1-y2);
  const solve=(u1,u2,u3)=>{const a=(u1*(y2-y3)+u2*(y3-y1)+u3*(y1-y2))/det,b=(x1*(u2-u3)+x2*(u3-u1)+x3*(u1-u2))/det;const e=u1-a*x1-b*y1;return [a,b,e];};
  const [a,b,e]=solve(Q[0][0],Q[1][0],Q[2][0]),[c,d,f]=solve(Q[0][1],Q[1][1],Q[2][1]);return [a,b,c,d,e,f];}
const base=read('index.html'),B=blocks(base);
export const cfg={sjA:+process.env.SJ||.72,shA:.9};
// Journey: seam end of the landscape seam, wedge to its right, running off the bottom edge
const E=seam[0];
const S1=atArc(74.9*cfg.sjA);
const Mj=affine([[0,372],[49.3,315.6],[95,388]],[[E[0],E[1]-8],[S1[0],S1[1]-8],[E[0]+.55*95+3,E[1]+cfg.sjA*16-8]]);
// Lessons horn: both branch starts sit on the landscape seam, the horn runs right off the frame edge
const H1=atY(+process.env.HY||80),H2=atArc(cum[seam.indexOf(H1)]-17.4*cfg.shA);
const sxh=+process.env.SXH||1.45,syh=+process.env.SYH||.8;
const Mh=affine([[161.6,136.8],[150.3,150],[250,140]],[[H1[0],H1[1]],[H2[0],H2[1]],[H1[0]+(250-161.6)*sxh,H1[1]+(140-136.8)*syh-6]]);
console.log('Mj',Mj.map(f2),'Mh',Mh.map(f2),'S1',S1.map(f2),'H1',H1.map(f2),'H2',H2.map(f2));
export {Mj,Mh,B,html,seam,atY,atArc};
const Cp=JSON.parse(process.env.PC||'[[322,30],[296,21],[256,25],[200,43]]'),Dp=JSON.parse(process.env.PD||'[[72,232],[108,246],[152,242],[192,212]]');
const a=arrows(html,Cp,Dp,1,'l');console.log(JSON.stringify(a.ic),JSON.stringify(a.id));
const out=assemble(html,{arrowSvg:a.svg,journey:mapFrag(B.journey,Mj,cfg.sjA),horn:mapFrag(B.horn,Mh,cfg.shA),post:mapFrag(B.post.split('\n').filter(l=>/font-size="4.7"/.test(l)).join('\n'),Mj,cfg.sjA)+'\n'+mapFrag(B.post.split('\n').filter(l=>!/font-size="4.7"/.test(l)).join('\n'),Mh,cfg.shA)});
const out2=out.replace(/x="212" y="(172|184|200|212|228|240|262)"/g,'x="222" y="$1"').replace('<use href="#up" x="342"','<use href="#up" x="352"');
fs.writeFileSync(PUB+'land-index.html',out2);
