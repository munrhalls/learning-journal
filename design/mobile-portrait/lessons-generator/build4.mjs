import * as FS from 'fs';
const bez=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const r1=v=>+v.toFixed(1);
const cr=pts=>{const n=pts.length,segs=[];for(let i=0;i<n-1;i++){const a=pts[Math.max(i-1,0)],b=pts[i],c=pts[i+1],d=pts[Math.min(i+2,n-1)];segs.push([b,[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],[c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6],c])}return segs};
const dstr=(segs,mv=true)=>(mv?`M${segs[0][0].map(r1)}`:`L${segs[0][0].map(r1)}`)+segs.map(s=>` C${s[1].map(r1)} ${s[2].map(r1)} ${s[3].map(r1)}`).join('');
import {TOP as TOP0,BOT as BOT0} from './pts.mjs';
const sm0=segs=>{const o=[];for(const g of segs)for(let t=0;t<=1;t+=.01)o.push(bez(g,t));return o};
const y0=(P,x)=>{let b=P[0];for(const p of P)if(Math.abs(p[0]-x)<Math.abs(b[0]-x))b=p;return b[1]};
const AMP=+process.env.AMP||1.8;
// shared (in-sync) irregular wobble: three incommensurate waves, peak ~AMP
const wob=x=>AMP*(0.5*Math.sin(2*Math.PI*x/37+0.6)+0.3*Math.sin(2*Math.PI*x/23+2.1)+0.2*Math.sin(2*Math.PI*x/61+4.0))/0.7;
const redo=(P0)=>{const S=sm0(cr(P0)),x0=P0[0][0],o=[P0[0]];for(let x=x0+6;x<290;x+=6){const env=Math.min(1,(x-x0)/20);o.push([x,y0(S,x)+wob(x)*env])}o.push(P0[P0.length-1]);return o};
const TOP=redo(TOP0),BOT=redo(BOT0);
const ts=cr(TOP), bs=cr(BOT);
const sm=segs=>{const o=[];for(const g of segs)for(let t=0;t<=1;t+=.01)o.push(bez(g,t));return o};
const T=sm(ts),B=sm(bs);
const yAt=(P,x)=>{let b=P[0];for(const p of P)if(Math.abs(p[0]-x)<Math.abs(b[0]-x))b=p;return b[1]};
const topD=dstr(ts), botD=dstr(bs);
const botRev=cr([...BOT].reverse());
const lumps=(P)=>{const y=x=>y0(P,x);let ss=0,n=0;for(let x=175;x<=275;x++){let m=0,c=0;for(let d=-15;d<=15;d++){m+=y(x+d);c++}const r=y(x)-m/c;ss+=r*r;n++}return Math.sqrt(ss/n)};
const wedge=`${topD} L${BOT[BOT.length-1].map(r1)} ${dstr(botRev,false).replace(/^L[^ ]+ /,'')} Z`;
// area
let A=0;for(let x=150.3;x<280;x+=.5){const a=x<161.6?136.8:yAt(T,x),b=yAt(B,x);if(b>a)A+=.5*(b-a)}
console.error('area',A.toFixed(0),'ratio to Journey',(A/3681).toFixed(2));
// centroid
let cx=0,cw=0;for(let x=150.3;x<280;x+=.5){const a=x<161.6?136.8:yAt(T,x),b=yAt(B,x);if(b>a){cx+=x*.5*(b-a);cw+=.5*(b-a)}}console.error('centroid x',(cx/cw).toFixed(1));

// ---------- stripe (white, black letters) ----------
const TOPb=sm0(cr(TOP0)),BOTb=sm0(cr(BOT0));
const half=(P,Pb)=>x=>y0(Pb,x)+0.5*(y0(P,x)-y0(Pb,x));   // stripe sees half the wobble
const ss=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const DX=+process.env.DX||0;
const X_END=188+DX,XL1=212+DX,XR0=250+DX,XB=274+DX;
// stripe = the middle band of the wedge interior; both edges inherit the dividers' own wobble
const Ti=x=>yAt(T,x)+3.25,Bi=x=>yAt(B,x)-3.25,Ii=x=>Bi(x)-Ti(x);
const GT=+process.env.GT||0.225,GB=+process.env.GB||0.225;
const topS=x=>Ti(x)+GT*Ii(x), botS=x=>Bi(x)-GB*Ii(x);
const WID=x=>botS(x)-topS(x);
const YC=x=>(topS(x)+botS(x))/2;
const YCs=x=>{let s=0,c=0;for(let d=-10;d<=10;d+=2){s+=YC(x+d);c++}return s/c};
const thc=x=>{const h=6;return Math.atan2(YC(x+h)-YC(x-h),2*h)};
const fx=v=>+v.toFixed(2);
// smooth stripe: one polygon, alpha ramps 0 -> 1 with a smootherstep so it fades into nothing
const body=[],bodyB=[];for(let x=X_END-2;x<=XB+2;x+=1){body.push([x,topS(x)]);bodyB.push([x,botS(x)])}
const stripeD='M'+body.map(p=>p.map(fx)).join(' L')+' L'+[...bodyB].reverse().map(p=>p.map(fx)).join(' L')+' Z';
const sst=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(t*(t*6-15)+10)};
const alpha=x=>x<XL1?sst((x-X_END)/(XL1-X_END)):(x>XR0?sst((XB-x)/(XB-XR0)):1);
const GX0=X_END-2,GX1=XB+2;
const stops=[...Array(41)].map((_,i)=>{const x=GX0+(GX1-GX0)*i/40;return `<stop offset="${(i/40).toFixed(3)}" stop-color="#fff" stop-opacity="${alpha(x).toFixed(3)}"/>`}).join('');
// bristle lines: many, very thin, each with its own fade bump (own span, peak and length), so they do not share the stripe's ramp
let sd=777;const rn=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296};
const LN=+process.env.LN||16;           // lines per set (white / black) per end
const TMIN=0.15,TMAX=0.26;              // thickness, vs 0.45 before
let gid=0;const grads=[],paths=[];
const PHI=+process.env.PHI||0.42;     // fan half-angle (rad): top lines enter from above, bottom lines from below
const FLX=X_END-(+process.env.FLD||14),FRX=XR0-(+process.env.FRD||40);
const fan=(xin,xout,v,t,pk,op,col,fxp)=>{const id='h'+(gid++);
  const ay=topS(xin)+v*WID(xin),m=(ay-YC(fxp))/(xin-fxp),k=Math.sqrt(1+m*m);
  const xa=Math.min(xin,xout),xb=Math.max(xin,xout);const a2=[],b2=[];
  for(let x=xa;x<=xb+1e-6;x+=2){const yv=ay+m*(x-xin);a2.push([x,yv-t*k/2]);b2.push([x,yv+t*k/2])}
  const mm=(o)=>o.toFixed(3);
  grads.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${fx(xa)}" y1="0" x2="${fx(xb)}" y2="0"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="${mm(pk*0.5)}" stop-color="${col}" stop-opacity="${mm(op*0.3)}"/><stop offset="${mm(pk)}" stop-color="${col}" stop-opacity="${mm(op)}"/><stop offset="${mm(pk+(1-pk)*0.5)}" stop-color="${col}" stop-opacity="${mm(op*0.3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`);
  paths.push(`<path d="M${a2.map(p=>p.map(fx)).join(' L')} L${b2.reverse().map(p=>p.map(fx)).join(' L')} Z" fill="url(#${id})"/>`)};
const vpos=(j,n)=>0.06+0.88*((j+0.5)/n)+(rn()-0.5)*(0.88/n)*0.8;
// end = 'L' (left, ramp X_END..XL1) or 'R' (right, ramp XR0..XB, mirrored)
for(const end of ['L','R']){
  const mir=x=>end==='L'?x:(X_END+XB)-x;           // mirror about the stripe's centre, for placing
  for(const [col,n,zone,opR,lenR] of [['#fff',LN,[-14,10],[0.25,0.70],[10,30]],['#000',LN,[2,16],[0.20,0.50],[8,24]]]){
    for(let j=0;j<n;j++){
      const v=vpos(j,n),t=TMIN+rn()*(TMAX-TMIN),len=lenR[0]+rn()*(lenR[1]-lenR[0]);
      let xs=X_END+zone[0]+rn()*(zone[1]-zone[0]);                 // start (outer side)
      // rarefied: longer, fainter lines are rarer further out
      const far=Math.max(0,(X_END+8-xs)/22);                        // 0 near the ramp ... 1 far out
      const op=(opR[0]+rn()*(opR[1]-opR[0]))*(1-0.55*far);
      const peak=0.3+rn()*0.4;
      const xin=end==='L'?xs+len:(X_END+XB)-(xs+len), xout=end==='L'?xs:(X_END+XB)-xs;
      const pk=end==='L'?peak:1-peak;
      fan(xin,xout,v,t,pk,op,col,end==='L'?FLX:FRX)}}}
const hairD='',hairRD='';
console.error('ramps: left',X_END,'->',XL1,'(',XL1-X_END,') right',XR0,'->',XB,'(',XB-XR0,') core',XL1,'..',XR0,'; stripe w at 200/231/262',WID(200).toFixed(1),WID(231).toFixed(1),WID(262).toFixed(1));
// letters
const fsz=7,LS=0.3,Wt=4.057*fsz+6*LS,cap=.716*fsz,lift=2,XC=233+DX;
const x0=XC-Wt/2,x1=XC+Wt/2;
// baseline = least-squares quadratic of the stripe's own centreline over the word, so it bends exactly as gently as the stripe
const fitQ=(f,xa,xb)=>{const n=40,X=[],Yv=[];for(let i=0;i<=n;i++){const x=xa+(xb-xa)*i/n;X.push(x-XC);Yv.push(f(x))}
  const S=(p)=>X.reduce((a,x)=>a+Math.pow(x,p),0),T2=(p)=>X.reduce((a,x,i)=>a+Math.pow(x,p)*Yv[i],0);
  const M=[[S(4),S(3),S(2)],[S(3),S(2),S(1)],[S(2),S(1),S(0)]],R=[T2(2),T2(1),T2(0)];
  const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D=det(M),col=(k)=>M.map((r,i)=>r.map((v,j)=>j===k?R[i]:v));
  const [A,Bq,C]=[0,1,2].map(k=>det(col(k))/D);return x=>A*(x-XC)*(x-XC)+Bq*(x-XC)+C};
const YCq=fitQ(YC,x0-6,x1+6);
const baseY=x=>YCq(x)-lift+cap/2;
const tp=[];for(let x=x0-4;x<=x1+4;x+=3)tp.push(`${x.toFixed(1)},${baseY(x).toFixed(2)}`);
console.error('text',x0.toFixed(1),'..',x1.toFixed(1),'alpha at text ends',alpha(x0).toFixed(2),alpha(x1).toFixed(2),'margins to full-alpha core',(x0-XL1).toFixed(1),(XR0-x1).toFixed(1));
console.error('stripe w@227/259.5/280',WID(227).toFixed(1),WID(259.5).toFixed(1),WID(280).toFixed(1),'ratio end/start',(WID(280)/WID(227)).toFixed(2),'aim gap',(topS(259.5)-139.6).toFixed(1));
// ---------- stars ----------
let seed=20261209;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const NS=+process.argv[3]||30;const mix=[.196,.37,.435];
const cnt=[Math.round(NS*mix[0]),Math.round(NS*mix[1])];cnt.push(NS-cnt[0]-cnt[1]);
const layers=[...Array(cnt[0]).fill([1.05,1]),...Array(cnt[1]).fill([.8,.8]),...Array(cnt[2]).fill([.6,.55])];
const seamSegs=[[[0,372],[30,340],[70,300],[85,250]],[[85,250],[100,200],[120,200],[132,176]],[[132,176],[144,152],[180,120],[200,90]],[[200,90],[220,60],[255,40],[280,0]]];
const seam=[];for(const s of seamSegs)for(let t=0;t<=1;t+=.01)seam.push(bez(s,t));
const cen=[...T,...B,...seam];
const placed=[];const CL=3.1;
const ok=(x,y,r)=>{
  if(x>280-CL-r-0.5)return false;
  if(yAt(T,x)>y-3.25-CL-r||yAt(B,x)<y+3.25+CL+r) return false;
  for(const c of cen){if(Math.hypot(x-c[0],y-c[1])<3.25+CL+r)return false}
  if(x>X_END-CL-r-2&&x<XB+CL+r+2&&Math.abs(y-YC(x))<WID(x)/2+CL+r)return false;
  for(const p of placed)if(Math.hypot(x-p.x,y-p.y)<5.8)return false;
  return true};
for(const [r,o] of layers){let best=null,bd=-1;
  for(let k=0;k<5000;k++){const x=150+rnd()*130,y=134+rnd()*92;if(!ok(x,y,r))continue;let md=1e9;for(const p of placed)md=Math.min(md,Math.hypot(x-p.x,y-p.y));if(md>bd){bd=md;best={x,y,r,o}}}
  if(!best){console.error('cannot place',r);continue}placed.push(best)}
const nn=placed.map(a=>Math.min(...placed.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y))));
console.error('stars',placed.length,'NN min',Math.min(...nn).toFixed(2),'mean',(nn.reduce((a,b)=>a+b)/nn.length).toFixed(2),'(Journey 5.80/8.68)');
const stars=placed.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r}" fill="#fff" opacity="${p.o}"/>`).join('');
FS.writeFileSync('/tmp/claude-1000/s/313958696504/scratchpad/wedge.txt',`  <!-- Lessons horn: cosmos wedge branching from the seam on the white side, over the consolidate tail; hand-flowed cream branches, white stripe that fades out like a dry brush. -->
  <clipPath id="Q"><path d="${wedge}"/></clipPath>
  <path d="${wedge}" fill="#000"/>
  <g id="stars2" clip-path="url(#Q)">${stars}</g>
  <defs><linearGradient id="Z" gradientUnits="userSpaceOnUse" x1="${GX0}" y1="0" x2="${GX1}" y2="0">${stops}</linearGradient>${grads.join("")}</defs>
  <path d="${stripeD}" fill="url(#Z)"/>
  ${paths.join("\n  ")}
  <path d="${topD}" fill="none" stroke="#f5e6c8" stroke-width="6.5" stroke-linecap="round"/>
  <path d="${botD}" fill="none" stroke="#f5e6c8" stroke-width="6.5" stroke-linecap="round"/>
`);
FS.writeFileSync('/tmp/claude-1000/s/313958696504/scratchpad/lessons.txt',`  <path id="Y" d="M${tp.join(' L')}" fill="none"/>
  <text font-size="${fsz}" font-weight="900" letter-spacing="${LS}" fill="#000" text-anchor="middle"><textPath href="#Y" startOffset="50%">Lessons</textPath></text>
`);


// gap profile: stripe edges vs the cream lines' inner edges (actual, with wobble)
{const rows=[];for(let x=Math.ceil(XL1);x<=XR0+4;x+=8){const gt=topS(x)-(yAt(T,x)+3.25),gb=(yAt(B,x)-3.25)-botS(x);rows.push(`x${x}: top ${gt.toFixed(1)} bottom ${gb.toFixed(1)} ratio ${(gb/gt).toFixed(2)}`)}console.error('GAPS',rows.join(' | '));
 const w=XC; console.error('at text centre',XC.toFixed(0),'top gap',(topS(XC)-(yAt(T,XC)+3.25)).toFixed(1),'bottom gap',((yAt(B,XC)-3.25)-botS(XC)).toFixed(1));}
