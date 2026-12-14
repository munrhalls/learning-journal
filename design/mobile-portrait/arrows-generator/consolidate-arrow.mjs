import fs from 'fs';
const f='/home/jan/work/projects/learning-journal/public/index.html';
let s=fs.readFileSync(f,'utf8');
const W=16.25, FS=8.2, LS=.3, HW=32, HL=22.4, T0=0, SEAMPAD=7.5;
let P=[[259.5,139.6],[251.7,116.15],[233.7,93.75],[199.4,64.8]]; // curvature +5%
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const sub=(P,t)=>{const a=lerp(P[0],P[1],t),b=lerp(P[1],P[2],t),c=lerp(P[2],P[3],t),d=lerp(a,b,t),e=lerp(b,c,t);return [lerp(d,e,t),e,c,P[3]];};
const bz=(P,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t*t*t*P[3][i]);};
const dbz=(P,t)=>{const u=1-t;return [0,1].map(i=>3*u*u*(P[1][i]-P[0][i])+6*u*t*(P[2][i]-P[1][i])+3*t*t*(P[3][i]-P[2][i]));};
const E_=5, tg=(v=>{const l=Math.hypot(...v);return [v[0]/l,v[1]/l];})([P[3][0]-P[2][0],P[3][1]-P[2][1]]);
P[2]=[P[2][0]+tg[0]*E_,P[2][1]+tg[1]*E_];P[3]=[P[3][0]+tg[0]*E_,P[3][1]+tg[1]*E_];
{let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(bz(P,m)[1]>126.5)lo=m;else hi=m;}P=sub(P,lo);} // tail ends above the horn
const N=400, S=[]; let acc=0, prev=null;
for(let i=0;i<=N;i++){const t=i/N,p=bz(P,t); if(prev)acc+=Math.hypot(p[0]-prev[0],p[1]-prev[1]); S.push({t,p,s:acc}); prev=p;}
const total=acc;
const tAt=a=>S.find(q=>q.s>=a)?.t ?? 1;
const unit=v=>{const l=Math.hypot(v[0],v[1]);return [v[0]/l,v[1]/l];};
const tan=t=>unit(dbz(P,t)); // tail -> head
const up=t=>{const v=tan(t);return [-v[1],v[0]];}; // glyph-up when reading head -> tail
const f2=n=>+n.toFixed(2);
const path=Q=>`M${Q[0].map(f2)} C${Q[1].map(f2)} ${Q[2].map(f2)} ${Q[3].map(f2)}`;
const off=(Q,o)=>Q.map((p,i)=>{const u=up(i/3);return [p[0]+u[0]*o,p[1]+u[1]*o];});
// seam: black is above it
const seamSeg=[[[0,372],[30,340],[70,300],[85,250]],[[85,250],[100,200],[120,200],[132,176]],[[132,176],[144,152],[180,120],[200,90]],[[200,90],[220,60],[255,40],[280,0]]];
const seam=[];seamSeg.forEach(g=>{for(let i=0;i<=200;i++)seam.push(bz(g,i/200));});
const seamY=x=>{let best=seam[0];for(const q of seam)if(Math.abs(q[0]-x)<Math.abs(best[0]-x))best=q;return best[1];};
const isBlack=p=>p[1]<seamY(p[0]);
const cross=S.find(q=>isBlack(q.p)); // first sample on the black side, from the tail
const aCross=cross.s;
// fade strips
const n=8, Ls=[12,7,10,5,11,8,6,9], Lmax=Math.max(...Ls);
const E=P[0], d0=tan(0);
let defs='',strips='';
Ls.forEach((L,k)=>{
  const o=(k-(n-1)/2)*(W/n);
  const e=[E[0]+d0[0]*L,E[1]+d0[1]*L];
  const st=[0,.25,.5,.75,1].map((x,i)=>`<stop offset="${x}" stop-color="#000" stop-opacity="${[0,.16,.5,.84,1][i]}"/>`).join('');
  defs+=`<linearGradient id="ar${k}" gradientUnits="userSpaceOnUse" x1="${f2(E[0])}" y1="${f2(E[1])}" x2="${f2(e[0])}" y2="${f2(e[1])}">${st}</linearGradient>`;
  strips+=`<path d="${path(off(P,o))}" stroke="url(#ar${k})"/>`;
});
const solid=sub(P,tAt(Lmax));
const ext=(Q,e=3)=>{const t=tan(1);return [Q[0],Q[1],[Q[2][0]+t[0]*e/2,Q[2][1]+t[1]*e/2],[Q[3][0]+t[0]*e,Q[3][1]+t[1]*e]];}; // approximate: split by param
// head
const th=tan(1), uh=up(1), B=P[3];
const tip=[B[0]+th[0]*HL,B[1]+th[1]*HL];
const c1=[B[0]-uh[0]*HW/2,B[1]-uh[1]*HW/2], c2=[B[0]+uh[0]*HW/2,B[1]+uh[1]*HW/2];
const headSVG=(col,nv)=>{ // tip radius 25% under the barb radius; barbs keep the divider's end radius
 const RB=3.25,RT=RB*.75,V=[tip,c1,c2],Rs=[RT,RB,RB],un=(a,b)=>unit([b[0]-a[0],b[1]-a[1]]);
 let dd='';
 V.forEach((p,i)=>{const u1=un(p,V[(i+2)%3]),u2=un(p,V[(i+1)%3]),h=Math.acos(u1[0]*u2[0]+u1[1]*u2[1])/2,r=Rs[i],k=r/Math.tan(h),
  s=[p[0]+u1[0]*k,p[1]+u1[1]*k],e=[p[0]+u2[0]*k,p[1]+u2[1]*k],cr=(-u1[0])*u2[1]-(-u1[1])*u2[0];
  dd+=`${i?'L':'M'}${s.map(f2)} A${r},${r} 0 0 ${cr>0?1:0} ${e.map(f2)} `;});
 return `<path d="${dd}Z" stroke="none"/>`;};

// text: reversed spine, baseline shifted by -.32*FS along glyph-up (centres the word in the shaft)
const rev=[P[3],P[2],P[1],P[0]];
const tp=rev.map((p,i)=>{const u=up(1-i/3);return [p[0]-u[0]*.32*FS,p[1]-u[1]*.32*FS];});
const startOff=f2((total-aCross)+SEAMPAD);
const out=`<!-- Consolidate arrow: thick curved shaft, black on the white side, white head on the black side; the tail dissolves in strips that fade at different lengths, cut straight; the word sits inside, white. -->
  <defs>${defs}</defs>
  <g clip-path="url(#W)" fill="none" stroke-width="${f2(W/n+.1)}">${strips}<path d="${path(ext(solid))}" stroke="#000" stroke-width="${W}"/></g>
  <g clip-path="url(#K)" fill="#fff"><path d="${path(ext(P))}" fill="none" stroke="#fff" stroke-width="${W}"/>${headSVG('#fff',uh)}</g>
  <path id="AT" d="${path(tp)}" fill="none"/>
  <text font-size="${FS}" font-weight="900" letter-spacing="${LS}" fill="#fff"><textPath href="#AT" startOffset="${startOff}">consolidate</textPath></text>`;
const a=s.indexOf('<path d="M259.5,139.6 C251.4,116.4 233.4,94 199.4,64.8" fill="none" stroke="#000"');
const bEnd=s.indexOf('</text>',s.indexOf('href="#T"'))+7;
if(a<0||bEnd<7)throw new Error('markers');
s=s.slice(0,a)+out+s.slice(bEnd);
fs.writeFileSync(f,s);
console.log({total:f2(total),aCross:f2(aCross),whiteSide:f2(total-aCross),startOff,textRoom:f2(aCross-SEAMPAD-Lmax)});
