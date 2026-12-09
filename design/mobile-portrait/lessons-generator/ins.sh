cd /home/jan/work/projects/learning-journal && git checkout -q public/index.html && node -e "
const fs=require('fs');const P='public/index.html';let h=fs.readFileSync(P,'utf8');
const w=fs.readFileSync('/tmp/claude-1000/s/313958696504/scratchpad/wedge.txt','utf8');
const t=fs.readFileSync('/tmp/claude-1000/s/313958696504/scratchpad/lessons.txt','utf8');
const seamLine='  <path d=\"M0,372 C30,340 70,300 85,250 S120,200 132,176 S180,120 200,90 S255,40 280,0\" fill=\"none\" stroke=\"#f5e6c8\"';
if(h.split(seamLine).length!==2)throw 'seam anchor';
h=h.replace(seamLine,w+seamLine);
const jl='  <g fill=\"#ffb000\" font-size=\"14\">';
if(h.split(jl).length!==2)throw 'amber anchor';
h=h.replace(jl,t+jl);
fs.writeFileSync(P,h);" && node .claude/skills/design-loop/shot.mjs /index.html 280 380 /tmp/claude-1000/s/313958696504/scratchpad/landing.png 4 >/dev/null && python3 -I -c "
from PIL import Image
im=Image.open('/tmp/claude-1000/s/313958696504/scratchpad/landing.png')
im.crop((560,440,1120,900)).resize((1120,920),Image.LANCZOS).save('/tmp/claude-1000/s/313958696504/scratchpad/wz.png')"
