// Landing kit: builds the arrows for any size and maps the Journey corner / Lessons horn art through an affine map.
import fs from 'fs';
export const f2=n=>+(+n).toFixed(2);
const unit=v=>{const l=Math.hypot(v[0],v[1]);return [v[0]/l,v[1]/l];};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const sub=(P,t)=>{const a=lerp(P[0],P[1],t),b=lerp(P[1],P[2],t),c=lerp(P[2],P[3],t),d=lerp(a,b,t),e=lerp(b,c,t);return [lerp(d,e,t),e,c,P[3]];};
export const bz=(P,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t*t*t*P[3][i]);};
const dbz=(P,t)=>{const u=1-t;return [0,1].map(i=>3*u*u*(P[1][i]-P[0][i])+6*u*t*(P[2][i]-P[1][i])+3*t*t*(P[3][i]-P[2][i]));};
// ---- seam / black side of a page, read from its clipPath K
export function blackSide(html){
  const d=html.match(/<clipPath id="K"><path d="([^"]+)"/)[1];
  const tok=d.match(/[A-Za-z]|-?\d*\.?\d+/g);let i=0,cur=[0,0],lastC2=null,poly=[],seam=[];
  const num=()=>+tok[i++];
  while(i<tok.length){const c=tok[i++];
    if(c==='M'){cur=[num(),num()];poly.push(cur);seam.push(cur);}
    else if(c==='C'||c==='S'){const segs=[];while(i<tok.length&&/[-\d.]/.test(tok[i][0])){let c1;if(c==='C'){c1=[num(),num()];}else{c1=lastC2?[2*cur[0]-lastC2[0],2*cur[1]-lastC2[1]]:cur;}
        const c2=[num(),num()],e=[num(),num()];for(let k=1;k<=60;k++){const p=bz([cur,c1,c2,e],k/60);poly.push(p);if(!seamDone)seam.push(p);}lastC2=c2;cur=e;}}
    else if(c==='L'){seamDone=true;cur=[num(),num()];poly.push(cur);}
    else if(c==='Z'){}
  }
  return {seam,isBlack:p=>{let ins=false;for(let a=0,b=poly.length-1;a<poly.length;b=a++){const[xi,yi]=poly[a],[xj,yj]=poly[b];if((yi>p[1])!==(yj>p[1])&&p[0]<(xj-xi)*(p[1]-yi)/(yj-yi)+xi)ins=!ins;}return ins;}};
}
let seamDone=false;
// ---- arrow
export function buildArrow(c){
  const {P:P0,W,FS,LS,HW,HL,RB,RT,EXT,Ls,PAD,tailBlack,isBlack,id,word}=c;
  const P=P0,n=8,N=400,S=[];let acc=0,prev=null;
  for(let i=0;i<=N;i++){const t=i/N,p=bz(P,t);if(prev)acc+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);S.push({t,p,s:acc});prev=p;}
  const total=acc,tAt=a=>S.find(q=>q.s>=a)?.t??1;
  const tan=t=>unit(dbz(P,t)),nrm=t=>{const v=tan(t);return [-v[1],v[0]];};
  const path=Q=>`M${Q[0].map(f2)} C${Q[1].map(f2)} ${Q[2].map(f2)} ${Q[3].map(f2)}`;
  const off=(Q,o)=>Q.map((p,i)=>{const u=nrm(i/3);return [p[0]+u[0]*o,p[1]+u[1]*o];});
  const ext=(Q,e)=>{const t=tan(1);return [Q[0],Q[1],[Q[2][0]+t[0]*e/2,Q[2][1]+t[1]*e/2],[Q[3][0]+t[0]*e,Q[3][1]+t[1]*e]];};
  const cross=S.find(q=>isBlack(q.p)!==tailBlack);const aCross=cross?cross.s:total;
  const tailCol=tailBlack?'#fff':'#000',headCol=tailBlack?'#000':'#fff',tailClip=tailBlack?'K':'W',headClip=tailBlack?'W':'K';
  const Lmax=Math.max(...Ls),E=P[0],d0=tan(0);let defs='',strips='';
  Ls.forEach((L,k)=>{const o=(k-(n-1)/2)*(W/n),e=[E[0]+d0[0]*L,E[1]+d0[1]*L];
    const st=[0,.25,.5,.75,1].map((x,i)=>`<stop offset="${x}" stop-color="${tailCol}" stop-opacity="${[0,.16,.5,.84,1][i]}"/>`).join('');
    defs+=`<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${f2(E[0])}" y1="${f2(E[1])}" x2="${f2(e[0])}" y2="${f2(e[1])}">${st}</linearGradient>`;
    strips+=`<path d="${path(off(P,o))}" stroke="url(#${id}${k})"/>`;});
  const solid=sub(P,tAt(Lmax));
  const th=tan(1),nh=nrm(1),B=P[3],tip=[B[0]+th[0]*HL,B[1]+th[1]*HL],c1=[B[0]-nh[0]*HW/2,B[1]-nh[1]*HW/2],c2=[B[0]+nh[0]*HW/2,B[1]+nh[1]*HW/2];
  const V=[tip,c1,c2],Rs=[RT,RB,RB],un=(a,b)=>unit([b[0]-a[0],b[1]-a[1]]);let dd='';
  V.forEach((p,i)=>{const u1=un(p,V[(i+2)%3]),u2=un(p,V[(i+1)%3]),h=Math.acos(u1[0]*u2[0]+u1[1]*u2[1])/2,r=Rs[i],k=r/Math.tan(h),
    s=[p[0]+u1[0]*k,p[1]+u1[1]*k],e=[p[0]+u2[0]*k,p[1]+u2[1]*k],cr=(-u1[0])*u2[1]-(-u1[1])*u2[0];
    dd+=`${i?'L':'M'}${s.map(f2)} A${f2(r)},${f2(r)} 0 0 ${cr>0?1:0} ${e.map(f2)} `;});
  const reverse=P[0][0]>P[3][0]; // read left to right
  let tp,off2=.32*FS,startAttr,anchor='';
  if(reverse){const rev=[P[3],P[2],P[1],P[0]];tp=rev.map((p,i)=>{const u=nrm(1-i/3);return [p[0]-u[0]*off2,p[1]-u[1]*off2];});
    startAttr=f2((total-aCross)+PAD);}
  else{tp=P.map((p,i)=>{const u=nrm(i/3);return [p[0]+u[0]*off2,p[1]+u[1]*off2];});startAttr=f2(Lmax+(aCross-PAD-Lmax)/2);anchor=' text-anchor="middle"';}
  const free=reverse?(total-Lmax)-((total-aCross)+PAD):(aCross-PAD-Lmax);
  const est=FS*(word==='consolidate'?5.6:3.2)+LS*word.length;
  const out=`<defs>${defs}</defs>
  <g clip-path="url(#${tailClip})" fill="none" stroke-width="${f2(W/n*1.05)}">${strips}<path d="${path(ext(solid,EXT))}" stroke="${tailCol}" stroke-width="${f2(W)}"/></g>
  <g clip-path="url(#${headClip})" fill="${headCol}"><path d="${path(ext(P,EXT))}" fill="none" stroke="${headCol}" stroke-width="${f2(W)}"/><path d="${dd}Z" stroke="none"/></g>
  <path id="${id}T" d="${path(tp)}" fill="none"/>
  <text font-size="${f2(FS)}" font-weight="900" letter-spacing="${f2(LS)}" fill="${headCol}"${anchor}><textPath href="#${id}T" startOffset="${startAttr}">${word}</textPath></text>`;
  return {svg:out,info:{total:f2(total),aCross:f2(aCross),free:f2(free),est:f2(est),head:B.map(f2),tip:tip.map(f2)}};
}
// ---- mobile spines (the numbers behind public/index.html)
export function mobileSpines(){
  const PC0=[[259.5,139.6],[251.7,116.15],[233.7,93.75],[199.4,64.8]];
  let C=PC0.map(p=>[...p]);const tg=unit([C[3][0]-C[2][0],C[3][1]-C[2][1]]);
  C[2]=[C[2][0]+tg[0]*5,C[2][1]+tg[1]*5];C[3]=[C[3][0]+tg[0]*5,C[3][1]+tg[1]*5];
  {let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(bz(C,m)[1]>126.5)lo=m;else hi=m;}C=sub(C,lo);}
  let D=[[16,270],[21,283],[46,297.8],[70,312.2]];
  {const d=unit([D[3][0]-D[0][0],D[3][1]-D[0][1]]),n=[-d[1],d[0]];[1,2].forEach(i=>{const v=[D[i][0]-D[0][0],D[i][1]-D[0][1]];const k=v[0]*n[0]+v[1]*n[1];D[i]=[D[i][0]+n[0]*k*.05,D[i][1]+n[1]*k*.05];});}
  D=D.map(p=>[p[0]+9.5,p[1]-12.5]);
  {const M=400;let acc=0,pr=D[0],tt=0;for(let i=1;i<=M;i++){const p=bz(D,i/M);acc+=Math.hypot(p[0]-pr[0],p[1]-pr[1]);pr=p;if(acc>=9){tt=i/M;break;}}D=sub(D,tt);}
  return {C,D};
}
export const MOBILE={W:16.25,FS:8.2,LS:.3,RB:3.25,RT:3.25*.75,EXT:3,Ls:[12,7,10,5,11,8,6,9],PAD:{c:7.5,d:7.5}};
// ---- affine map of an svg fragment. M=[a,b,c,d,e,f]: x'=a*x+b*y+e, y'=c*x+d*y+f ; su scales sizes
export function mapFrag(s,M,su){
  const [a,b,c,d,e,f]=M,mp=(x,y)=>[a*x+b*y+e,c*x+d*y+f].map(f2);
  s=s.replace(/ d="([^"]+)"/g,(m,dd)=>{const tok=dd.match(/[A-Za-z]|-?\d*\.?\d+/g);let o='',i=0;
    while(i<tok.length){const cm=tok[i++];if(/[A-Za-z]/.test(cm)){if(cm==='Z'||cm==='z'){o+='Z ';continue;}o+=cm;continue;}
      i--;const x=+tok[i++],y=+tok[i++];o+=mp(x,y).join(',')+' ';}
    return ` d="${o.trim()}"`;});
  s=s.replace(/points="([^"]+)"/g,(m,p)=>{const n=p.trim().split(/[\s,]+/).map(Number);const out=[];for(let i=0;i<n.length;i+=2)out.push(mp(n[i],n[i+1]).join(','));return `points="${out.join(' ')}"`;});
  s=s.replace(/<(circle|text)([^>]*?)>/g,(m,t,at)=>{
    at=at.replace(/\bcx="([-\d.]+)" cy="([-\d.]+)"/,(q,x,y)=>{const[xx,yy]=mp(+x,+y);return `cx="${xx}" cy="${yy}"`;});
    at=at.replace(/\bx="([-\d.]+)" y="([-\d.]+)"/,(q,x,y)=>{const[xx,yy]=mp(+x,+y);return `x="${xx}" y="${yy}"`;});
    at=at.replace(/\br="([-\d.]+)"/,(q,r)=>`r="${f2(r*su)}"`);
    return `<${t}${at}>`;});
  s=s.replace(/(x1|y1|x2|y2)="([-\d.]+)"/g,(m)=>m); // gradients handled below
  s=s.replace(/<linearGradient([^>]*)>/g,(m,at)=>{const mm=at.match(/gradientTransform="matrix\(([^)]*)\)"/);
    // svg matrix(a b c d e f): x'=a*x+c*y+e, y'=b*x+d*y+f ; compose new map after the old one
    const N=[a,c,b,d,e,f];let R=N;
    if(mm){const o=mm[1].split(/[\s,]+/).map(Number);R=[N[0]*o[0]+N[2]*o[1],N[1]*o[0]+N[3]*o[1],N[0]*o[2]+N[2]*o[3],N[1]*o[2]+N[3]*o[3],N[0]*o[4]+N[2]*o[5]+N[4],N[1]*o[4]+N[3]*o[5]+N[5]];at=at.replace(mm[0],'');}
    return `<linearGradient${at} gradientTransform="matrix(${R.map(v=>+v.toFixed(5)).join(' ')})">`;});
  const sc=(attr)=>{s=s.replace(new RegExp(attr+'="([-\\d.]+)"','g'),(m,v)=>`${attr}="${f2(v*su)}"`);};
  sc('stroke-width');sc('font-size');sc('letter-spacing');
  s=s.replace(/startOffset="([-\d.]+)"/g,(m,v)=>`startOffset="${f2(v*su)}"`);
  return s;
}
