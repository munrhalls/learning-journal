import fs from 'fs';
const f='/home/jan/work/projects/learning-journal/public/index.html';
let s=fs.readFileSync(f,'utf8');
const W=16.25, FS=8.2, LS=.3, HW=+(process.env.HW||28), HL=+(process.env.HL||16), SEAMPAD=7.5;
const SH=(process.env.SH||'7,-9.5').split(',').map(Number), TRIM=+(process.env.TRIM||8);
let P=[[16,270],[21,283],[46,297.8],[70,312.2]];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const sub=(P,t)=>{const a=lerp(P[0],P[1],t),b=lerp(P[1],P[2],t),c=lerp(P[2],P[3],t),d=lerp(a,b,t),e=lerp(b,c,t);return [lerp(d,e,t),e,c,P[3]];};
const bz=(P,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t*t*t*P[3][i]);};
const dbz=(P,t)=>{const u=1-t;return [0,1].map(i=>3*u*u*(P[1][i]-P[0][i])+6*u*t*(P[2][i]-P[1][i])+3*t*t*(P[3][i]-P[2][i]));};
const unit=v=>{const l=Math.hypot(v[0],v[1]);return [v[0]/l,v[1]/l];};
// curvature +5%: scale control offsets from the chord
{const d=unit([P[3][0]-P[0][0],P[3][1]-P[0][1]]),n=[-d[1],d[0]];
 [1,2].forEach(i=>{const v=[P[i][0]-P[0][0],P[i][1]-P[0][1]];const k=v[0]*n[0]+v[1]*n[1];P[i]=[P[i][0]+n[0]*k*.05,P[i][1]+n[1]*k*.05];});}
P=P.map(p=>[p[0]+SH[0],p[1]+SH[1]]);
// trim the tail end by arc length
{const M=400;let acc=0,pr=P[0],tt=0;for(let i=1;i<=M;i++){const p=bz(P,i/M);acc+=Math.hypot(p[0]-pr[0],p[1]-pr[1]);pr=p;if(acc>=TRIM){tt=i/M;break;}}P=sub(P,tt);}
const N=400,S=[];let acc=0,prev=null;
for(let i=0;i<=N;i++){const t=i/N,p=bz(P,t);if(prev)acc+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);S.push({t,p,s:acc});prev=p;}
const total=acc, tAt=a=>S.find(q=>q.s>=a)?.t??1;
const tan=t=>unit(dbz(P,t));            // tail -> head
const nrm=t=>{const v=tan(t);return [-v[1],v[0]];};  // left-hand normal
const f2=n=>+n.toFixed(2);
const path=Q=>`M${Q[0].map(f2)} C${Q[1].map(f2)} ${Q[2].map(f2)} ${Q[3].map(f2)}`;
const off=(Q,o)=>Q.map((p,i)=>{const u=nrm(i/3);return [p[0]+u[0]*o,p[1]+u[1]*o];});
const seamSeg=[[[0,372],[30,340],[70,300],[85,250]],[[85,250],[100,200],[120,200],[132,176]],[[132,176],[144,152],[180,120],[200,90]],[[200,90],[220,60],[255,40],[280,0]]];
const seam=[];seamSeg.forEach(g=>{for(let i=0;i<=200;i++)seam.push(bz(g,i/200));});
const seamY=x=>{let b=seam[0];for(const q of seam)if(Math.abs(q[0]-x)<Math.abs(b[0]-x))b=q;return b[1];};
const isBlack=p=>p[1]<seamY(p[0]);
const cross=S.find(q=>!isBlack(q.p)); const aCross=cross.s;
const n=8,Ls=[12,7,10,5,11,8,6,9],Lmax=Math.max(...Ls);
const E=P[0],d0=tan(0);let defs='',strips='';
Ls.forEach((L,k)=>{const o=(k-(n-1)/2)*(W/n),e=[E[0]+d0[0]*L,E[1]+d0[1]*L];
 const st=[0,.25,.5,.75,1].map((x,i)=>`<stop offset="${x}" stop-color="#fff" stop-opacity="${[0,.16,.5,.84,1][i]}"/>`).join('');
 defs+=`<linearGradient id="db${k}" gradientUnits="userSpaceOnUse" x1="${f2(E[0])}" y1="${f2(E[1])}" x2="${f2(e[0])}" y2="${f2(e[1])}">${st}</linearGradient>`;
 strips+=`<path d="${path(off(P,o))}" stroke="url(#db${k})"/>`;});
const solid=sub(P,tAt(Lmax));
const ext=(Q,e=3)=>{const t=tan(1);return [Q[0],Q[1],[Q[2][0]+t[0]*e/2,Q[2][1]+t[1]*e/2],[Q[3][0]+t[0]*e,Q[3][1]+t[1]*e]];};
const th=tan(1),nh=nrm(1),B=P[3],tip=[B[0]+th[0]*HL,B[1]+th[1]*HL];
const c1=[B[0]-nh[0]*HW/2,B[1]-nh[1]*HW/2],c2=[B[0]+nh[0]*HW/2,B[1]+nh[1]*HW/2];
const headSVG=(col,nv)=>{ // tip radius 25% under the barb radius; barbs keep the divider's end radius
 const RB=3.25,RT=RB*.75,V=[tip,c1,c2],Rs=[RT,RB,RB],un=(a,b)=>unit([b[0]-a[0],b[1]-a[1]]);
 let dd='';
 V.forEach((p,i)=>{const u1=un(p,V[(i+2)%3]),u2=un(p,V[(i+1)%3]),h=Math.acos(u1[0]*u2[0]+u1[1]*u2[1])/2,r=Rs[i],k=r/Math.tan(h),
  s=[p[0]+u1[0]*k,p[1]+u1[1]*k],e=[p[0]+u2[0]*k,p[1]+u2[1]*k],cr=(-u1[0])*u2[1]-(-u1[1])*u2[0];
  dd+=`${i?'L':'M'}${s.map(f2)} A${r},${r} 0 0 ${cr>0?1:0} ${e.map(f2)} `;});
 return `<path d="${dd}Z" stroke="none"/>`;};

// text: reads tail -> head; glyph-up is the right-hand side, so the baseline sits .32*FS on the left of the spine
const tp=P.map((p,i)=>{const u=nrm(i/3);return [p[0]+u[0]*.32*FS,p[1]+u[1]*.32*FS];});
const mid=f2(Lmax+(aCross-SEAMPAD-Lmax)/2);
const out=`<!-- Decide arrow: mirror of the consolidate arrow. Thick curved shaft, white on the black side, black head on the white side; the tail dissolves in strips cut straight; the word sits inside, black. -->
  <defs>${defs}</defs>
  <g clip-path="url(#K)" fill="none" stroke-width="${f2(W/n+.1)}">${strips}<path d="${path(solid)}" stroke="#fff" stroke-width="${W}"/></g>
  <g clip-path="url(#W)" fill="#000"><path d="${path(ext(P))}" fill="none" stroke="#000" stroke-width="${W}"/>${headSVG('#000',nh)}</g>
  <path id="DT" d="${path(tp)}" fill="none"/>
  <text font-size="${FS}" font-weight="900" letter-spacing="${LS}" fill="#000" text-anchor="middle"><textPath href="#DT" startOffset="${mid}">decide</textPath></text>`;
const a=s.indexOf('<path d="M16,270 C21,283 46,297.8 70,312.2" fill="none" stroke="#fff" stroke-width="4.5"');
const bEnd=s.indexOf('</text>',s.indexOf('href="#U"'))+7;
if(a<0||bEnd<7)throw new Error('markers');
s=s.slice(0,a)+out+s.slice(bEnd);
fs.writeFileSync(f,s);
console.log({total:f2(total),aCross:f2(aCross),tail:E.map(f2),head:B.map(f2),tip:tip.map(f2),c1:c1.map(f2),c2:c2.map(f2),mid});
