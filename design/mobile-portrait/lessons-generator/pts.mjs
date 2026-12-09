// user's red strokes -> centerlines. top: red = centerline; bottom: red = outer (lower) edge -> minus 3.25
const redTop=[[170,137.2],[180,136],[190,135.5],[195,134.5],[200,135],[205,135.8],[210,136],[215,135.5],[220,134.5],[225,133.8],[230,133.2],[235,133],[240,133],[245,134],[250,133.8],[255,132.5],[260,131.2],[265,130.5],[270,129.5],[275,126.8],[280,124.5]];
const redBot=[[165,155.5],[170,156.5],[175,157],[180,157],[185,158.5],[190,160.8],[195,162.5],[200,164.5],[205,165.5],[210,167.2],[215,170.5],[220,175.2],[225,177.2],[230,180.2],[235,184],[240,190],[245,193.5],[250,199.2],[255,202.8],[260,206.8],[265,211],[270,215.2],[275,220.2],[280,222]];
const smooth=a=>a.map((p,i)=>i===0||i===a.length-1?p:[p[0],.25*a[i-1][1]+.5*p[1]+.25*a[i+1][1]]);
const every=(a,k)=>a.filter((p,i)=>i%k===0||i===a.length-1);
const rd=a=>a.map(p=>[p[0],+p[1].toFixed(1)]);
export const TOP=[[161.6,136.8],...rd(every(smooth(redTop),2)),[290,121.5]];
export const BOT=[[150.3,150],...rd(every(smooth(redBot).map(p=>[p[0],p[1]-3.25]),2)),[290,226]];
// imperfection metric: rms of residual from a 50-unit moving average, per line
export const imperf=(P,pts)=>{const xs=[];for(let x=175;x<=275;x+=1)xs.push(x);const y=x=>{for(let i=0;i<pts.length-1;i++)if(x>=pts[i][0]&&x<=pts[i+1][0]){const t=(x-pts[i][0])/(pts[i+1][0]-pts[i][0]);return pts[i][1]+t*(pts[i+1][1]-pts[i][1])}return NaN};
 let s=0,n=0;for(const x of xs){let m=0,c=0;for(let d=-25;d<=25;d++){const v=y(x+d);if(!isNaN(v)){m+=v;c++}}const r=y(x)-m/c;s+=r*r;n++}return Math.sqrt(s/n)};
if(process.argv[1].endsWith('pts.mjs')){console.log(JSON.stringify(TOP));console.log(JSON.stringify(BOT));
 const oldT=[[161.6,136.8],[178,137.3],[198,135.7],[218,137.0],[238,135.2],[258,135.9],[274,134.6],[290,134.4]],oldB=[[150.3,150],[168,151.2],[188,154.6],[208,164.8],[228,176.2],[246,189.0],[264,205.5],[280,218.0],[290,228.5]];
 console.log('imperfection rms (50-unit window) top old/new',imperf(0,oldT).toFixed(2),imperf(0,TOP).toFixed(2),'bottom old/new',imperf(0,oldB).toFixed(2),imperf(0,BOT).toFixed(2))}
