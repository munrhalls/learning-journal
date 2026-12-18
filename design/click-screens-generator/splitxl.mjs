// Three-pane layout (large-desktop): top bar, a rail on the left, a list in the middle, the reading on the right,
// as the size's own topic and journal pages do. About pages are one centred reading column under the bar.
import fs from 'fs';
import { ORD, TOPICS, back, BLOCKS } from './shared.mjs';
const AM = '#ffb000', CR = '#f5e6c8';
const svg = (kind, c, n, sw) => ({
  chev: `<svg viewBox="0 0 12 12" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M8,2 L4,6 L8,10"/></svg>`,
  home: `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5,8 L8,2 L14.5,8 M3,7 V14 H13 V7"/></svg>`,
  mag: `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5,10.5 L14.5,14.5"/></svg>`,
}[kind]);
export function build(T, out) {
  const X = T.xl, R = X.row, D = X.side, B = X.bar, A = X.about;
  const write = (name, html) => fs.writeFileSync(`${out}${T.prefix}${name}.html`, html);
  const top = B.h + 1, mTop = X.mh1.pt + X.mh1.lh + X.mh1.pb + X.mh1.bw;
  const fitN = rh => Math.max(3, Math.floor((T.H - top - mTop) / rh));
  const bar = (white, tail = '') => { const ic = white ? '#555' : CR; return `<div id="b">${svg('chev', ic, B.chev, B.sw)}<span>Home</span><span class="ic">${svg('home', ic, B.ico, B.sw)}${svg('mag', ic, B.ico, B.sw)}</span></div>`; };
  const common = white => `html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:${white ? '#fff' : '#000'};color:${white ? '#222' : CR}}
#b{position:absolute;left:0;right:0;top:0;height:${B.h}px;display:flex;align-items:center;gap:${B.gap}px;padding:0 ${B.pad}px;font-size:${B.font}px;border-bottom:1px solid ${white ? '#666' : 'rgba(245,230,200,.6)'}}
#b span:first-of-type{opacity:.7}.ic{margin-left:auto;display:flex;gap:${B.icgap}px}`;
  const reading = (white, h, d, blocks) => `<div id="s"><div><h1>${h}</h1><div class="d">${d}</div>` + blocks.map(([h2, ps]) => (h2 ? `<h2>${h2}</h2>` : '') + ps.map(t => `<p>${t}</p>`).join('')).join('') + '</div></div>';
  function page(name, title, white, listCss, railK, railItems, mTitle, mCount, rows, rh, readH, readD) {
    const rail = `<div class="k">${railK}</div>` + railItems.map(([t, n], i) => `<div class="i${i === 0 ? ' on' : ''}">${t}${n ? `<span class="n">${n}</span>` : ''}</div>`).join('');
    write(name, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.prefix.replace('-', ' ')}${title}</title>
<style>
${common(white)}
#r{position:absolute;left:0;top:${top}px;bottom:0;width:${X.railW}px;border-right:1.5px solid ${CR};padding:28px 0;box-sizing:border-box}
#r .k{font-size:13px;letter-spacing:1.5px;text-transform:uppercase;opacity:.55;padding:0 32px 12px}
#r .i{height:52px;display:flex;align-items:center;padding:0 32px;font-size:20px;border-left:4px solid transparent;gap:10px;color:${white ? '#222' : CR}}
#r .i.on{background:${white ? '#f4f1ea' : 'rgba(245,230,200,.12)'};border-left-color:${white ? '#000' : AM};color:${white ? '#000;font-weight:bold' : AM}}#r .i .n{margin-left:auto;font-size:15px;opacity:.6}
#m{position:absolute;left:${X.railW + 1}px;top:${top}px;bottom:0;width:${X.midW}px;border-right:1.5px solid ${CR};overflow:hidden}
#m h1{margin:0;padding:${X.mh1.pt}px 32px ${X.mh1.pb}px;font-size:${X.mh1.size}px;line-height:${X.mh1.lh}px;color:${white ? '#000' : AM};border-bottom:${X.mh1.bw}px solid ${CR};background:${white ? '#fff' : '#000'};position:relative;z-index:2}
#m h1 small{font-size:18px;font-weight:normal;opacity:.6;margin-left:12px}
#m .e{box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:0 32px;border-left:4px solid transparent;overflow:hidden}
#m .e.on{background:${white ? '#f4f1ea' : 'rgba(245,230,200,.12)'};border-left-color:${white ? '#000' : AM}}
#m .e small{font-size:14px;line-height:18px;color:${white ? '#666' : 'rgba(245,230,200,.6)'}}
${listCss}
#s{position:absolute;left:${X.railW + X.midW + 2}px;right:0;top:${top}px;bottom:0;overflow:hidden}
#s>div{max-width:${D.max}px;margin:0 auto;padding:${D.pad}px}
#s h1{margin:0 0 8px;font-size:${D.h1}px;line-height:${D.h1lh}px;color:${white ? '#000' : AM}}.d{font-size:${D.d}px;margin:0 0 ${D.dmb}px;color:${white ? '#666' : 'rgba(245,230,200,.6)'}}
#s h2{margin:${D.h2mt}px 0 ${D.h2mb}px;font-size:${D.h2}px;line-height:${D.h2lh}px;color:${white ? '#000' : '#fff'}}#s p{margin:0 0 ${D.pmb}px;font-size:${D.p}px;line-height:${D.plh}px}
</style></head><body>
${bar(white)}<div id="r">${rail}</div><div id="m"><h1>${mTitle}${mCount ? `<small>${mCount}</small>` : ''}</h1>${rows}</div>${reading(white, readH, readD, BLOCKS)}
</body></html>
`);
  }
  const railTopics = [['All consolidations', 28], ...TOPICS.map(t => [t, null])];
  // 1 consolidate (black)
  { const n = fitN(R.h), rows = Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.h}px"><small>${TOPICS[i % 8]} · ${back(i * 2 + (i ? 1 : 0)).s}</small><div class="t"><b>${7 - (i % 7)}</b>${ORD[i]} entry title</div></div>`).join('');
    page('consolidate', 'consolidations', false, `#m .t{font-size:${R.title}px;line-height:${R.titleLh}px;color:${AM}}#m .t b{display:inline-block;width:24px;text-align:right;margin-right:16px}`, 'Consolidations', railTopics, 'All consolidations', 28, rows, R.h, '7&nbsp; Latest entry title', 'Published Dec 7, 2026 · data structures'); }
  // 2 decide (white)
  { const n = fitN(R.h), rows = Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.h}px"><small>${back(i * 4).y}</small><div class="t">${ORD[i]} decision title</div></div>`).join('');
    page('decide', 'decisions', true, `#m .t{font-size:${R.title}px;line-height:${R.titleLh}px;font-weight:bold;color:#000}`, 'Decisions', [['All decisions', 9], ['December 2026', 3], ['November 2026', 3], ['October 2026', 2], ['September 2026', 1]], 'All decisions', 9, rows, R.h, 'Latest decision title', 'Decided Dec 7, 2026'); }
  // 3 lessons (black)
  { const TX = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt','Dolor sit amet consectetur','Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip','Duis aute irure dolor','Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia','Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium','Nemo enim ipsam voluptatem','Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet','At vero eos et accusamus et iusto odio dignissimos','Temporibus autem quibusdam'];
    const rows = TX.slice(0, fitN(R.hl)).map((t, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.hl}px"><div class="t">${t}</div><small>from ${TOPICS[i % 8]} · ${7 - (i % 7)}</small></div>`).join('');
    page('lessons', 'lessons', false, `#m .t{font-size:${R.ltitle}px;line-height:${R.ltitleLh}px;color:${AM};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`, 'Lessons', [['All lessons', 12], ...TOPICS.map(t => [t, null])], 'All lessons', 12, rows, R.hl, '7&nbsp; Latest entry title', 'Source of the lesson · data structures · Dec 7, 2026'); }
  // 4 journey (black)
  { const k = X.jr.k, pitch = Math.round(50 * k), n = fitN(pitch), sx = y => 32 + 10 * k + 3.2 * k * Math.sin(y / (38 * k));
    const DT = ['Dec 7, 2026','Nov 28, 2026','Nov 2, 2026','Oct 14, 2026','Sep 3, 2026','Aug 12, 2026','Jul 1, 2026','Jun 9, 2026','May 2, 2026','Mar 18, 2026','Feb 6, 2026','Jan 11, 2026'];
    const pts = []; for (let y = 0; y <= n * pitch - pitch * 0.35; y += 2) pts.push(sx(y).toFixed(1) + ',' + (y + 4));
    const dots = Array.from({ length: n }, (_, i) => { const y = i * pitch + Math.round(pitch * 0.4); return `<circle cx="${sx(y).toFixed(1)}" cy="${y}" r="${(4.5 * k).toFixed(1)}" fill="${AM}" stroke="#000" stroke-width="${(2 * k).toFixed(1)}"/>`; }).join('');
    const rows = `<div style="position:relative"><svg style="position:absolute;left:0;top:0;z-index:1;pointer-events:none" width="${X.midW}" height="${n * pitch}" viewBox="0 0 ${X.midW} ${n * pitch}"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>` +
      Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${pitch}px;padding-left:${32 + Math.round(32 * k)}px"><small>${DT[i]}</small><div class="t">${ORD[i]} milestone title</div></div>`).join('') + '</div>';
    page('journey', 'journey', false, `#m .t{font-size:${R.ltitle}px;line-height:${R.ltitleLh}px;color:${AM}}`, 'Journey', [['All milestones', 12], ['2026', 12], ['2025', null]], 'All milestones', 12, rows, pitch, '7&nbsp; Latest entry title', 'Milestone · Dec 7, 2026 · data structures'); }
  // 5, 6 orbs: centred reading column under the bar
  const orb = (fill, t) => `<svg viewBox="0 0 44 44" width="${A.orb}" height="${A.orb}"><circle cx="22" cy="22" r="22" fill="${fill}"/><text x="22" y="${t.length > 1 ? 27.5 : 28}" font-size="${t.length > 1 ? 16 : 18}" font-weight="bold" text-anchor="middle" fill="#000" font-family="sans-serif">${t}</text></svg>`;
  function about(name, title, white, fill, tx, t) {
    const w = A.max - 2 * D.pad, lines = s => Math.ceil(s.length * D.p * 0.46 / w);
    let y = top + D.pad + A.orb + A.orbLine + X.mh1.bw + A.after, html = '';
    for (const [h, ps] of BLOCKS) {
      const hd = h ? Math.max(D.h2mt, D.pmb) - D.pmb + D.h2lh + D.h2mb : 0, add = hd + ps.reduce((a, s) => a + lines(s) * D.plh + D.pmb, 0);
      if (html && y + add > T.H * 0.86) { if (h && y + hd + lines(ps[0]) * D.plh + D.pmb <= T.H * 0.86) html += `<h2>${h}</h2><p>${ps[0]}</p>`; break; }
      y += add; html += (h ? `<h2>${h}</h2>` : '') + ps.map(s => `<p>${s}</p>`).join('');
    }
    write(name, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.prefix.replace('-', ' ')}${title}</title>
<style>
${common(white)}
#s{position:absolute;left:0;right:0;top:${top}px;bottom:0;overflow:hidden}#s>div{max-width:${A.max}px;margin:0 auto;padding:${D.pad}px}
.hd{display:flex;align-items:center;gap:${A.orbGap}px;padding-bottom:${A.orbLine}px;border-bottom:${X.mh1.bw}px solid ${CR};margin-bottom:${A.after}px}.hd h1{margin:0;font-size:${D.h1}px;line-height:${D.h1lh}px;color:${white ? '#000' : AM}}
h2{margin:${D.h2mt}px 0 ${D.h2mb}px;font-size:${D.h2}px;line-height:${D.h2lh}px;color:${white ? '#000' : '#fff'}}p{margin:0 0 ${D.pmb}px;font-size:${D.p}px;line-height:${D.plh}px}
</style></head><body>
${bar(white)}<div id="s"><div><div class="hd">${orb(fill, tx)}<h1>${t}</h1></div>${html}</div></div>
</body></html>
`);
  }
  about('about-i', 'about me', false, AM, 'I', 'About me');
  about('about-ai', 'about ai', true, CR, 'AI', 'About AI');
  console.log('built', T.prefix, 'xl');
}
