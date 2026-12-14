import fs from 'fs';
import {buildArrow,blackSide,mobileSpines,MOBILE,mapFrag,f2} from './kit.mjs';
export const PUB='/home/jan/work/projects/learning-journal/public/';
export const read=n=>fs.readFileSync(PUB+n,'utf8');
export function blocks(html){
  const L=html.split('\n');const ix=re=>L.findIndex(l=>re.test(l));
  const j=ix(/<!-- Journey corner/),h=ix(/<!-- Lessons horn/);
  const seam=L.findIndex((l,i)=>i>h&&/stroke="#f5e6c8"/.test(l)&&/stroke-linecap/.test(l)&&/fill="none"/.test(l)&&/^\s*<path d="M[^"]*S/.test(l));
  const end=ix(/<g fill="#ffb000" font-size="14">/);
  return {journey:L.slice(j,h).join('\n'),horn:L.slice(h,seam).join('\n'),post:L.slice(seam+1,end).join('\n')};
}
// arrows from base spines through diag map (sx,sy), sizes by su
export function arrows(html,Pc,Pd,su,pre){
  const {isBlack}=blackSide(html);const M=MOBILE;
  const c=buildArrow({P:Pc,W:M.W*su,FS:M.FS*su,LS:M.LS*su,HW:32*su,HL:22.4*su,RB:M.RB*su,RT:M.RT*su,EXT:M.EXT*su,Ls:M.Ls.map(v=>v*su),PAD:M.PAD.c*su,tailBlack:false,isBlack,id:pre+'a',word:'consolidate'});
  const d=buildArrow({P:Pd,W:M.W*su,FS:M.FS*su,LS:M.LS*su,HW:27*su,HL:18.9*su,RB:M.RB*su,RT:M.RT*su,EXT:M.EXT*su,Ls:M.Ls.map(v=>v*su),PAD:M.PAD.d*su,tailBlack:true,isBlack,id:pre+'b',word:'decide'});
  return {svg:`  <!-- Consolidate arrow: thick curved shaft, black on the white side, white rounded head on the black side; tail dissolves in strips, cut straight; the word sits inside, white. -->\n  ${c.svg}\n  <!-- Decide arrow: the mirror. White on the black side, black rounded head on the white side, word inside, black. -->\n  ${d.svg}`,ic:c.info,id:d.info};
}
// swap the old arrow lines of a landing page for: arrows + journey + horn, and add the post block after the seam stroke
export function assemble(html,{arrowSvg,journey,horn,post}){
  const L=html.split('\n');
  const black=L.findIndex(l=>/^\s*<path d="M[^"]*Z" fill="#000"\/>\s*$/.test(l));
  const seam=L.findIndex((l,i)=>i>black&&/stroke="#f5e6c8"/.test(l)&&/stroke-linecap/.test(l)&&/fill="none"/.test(l));
  if(black<0||seam<0)throw new Error('markers '+black+' '+seam);
  const out=[...L.slice(0,black+1),arrowSvg,journey,horn,L[seam],post,...L.slice(seam+1)];
  return out.join('\n');
}
export const diag=(sx,sy)=>[sx,0,0,sy,0,0];
export const mapPts=(P,M)=>P.map(p=>[M[0]*p[0]+M[1]*p[1]+M[4],M[2]*p[0]+M[3]*p[1]+M[5]]);
