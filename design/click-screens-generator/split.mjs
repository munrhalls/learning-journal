// Two-pane layout (tablet-landscape and the like): a list pane on the left, the selected item's reading on the right,
// as the size's own topic/journal pages do. About pages are a single centred reading column like the size's search pages.
import fs from 'fs';
import { ORD, TOPICS, back, BLOCKS } from './shared.mjs';
const AM = '#ffb000', CR = '#f5e6c8';
const svg = (kind, c, n, sw) => ({
  chev: `<svg viewBox="0 0 12 12" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M8,2 L4,6 L8,10"/></svg>`,
  home: `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5,8 L8,2 L14.5,8 M3,7 V14 H13 V7"/></svg>`,
  mag: `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5,10.5 L14.5,14.5"/></svg>`,
}[kind]);
export function build(T, out) {
  const S = T.split, R = S.row, D = S.side, A = S.about;
  const listTop = S.bar.h + S.h1.pt + S.h1.lh + S.h1.pb + S.h1.bw + 8;
  const fitN = rh => Math.max(3, Math.floor((T.H - listTop) / rh));
  const write = (name, html) => fs.writeFileSync(`${out}${T.prefix}${name}.html`, html);
  const side = (white, h, d) => `<div id="s"><h1>${h}</h1><div class="d">${d}</div>` + BLOCKS.slice(0, 4).map(([h2, ps]) => (h2 ? `<h2>${h2}</h2>` : '') + ps.map(t => `<p>${t}</p>`).join('')).join('') + '</div>';
  function split(name, title, white, listCss, listHtml, heading, sideHtml) {
    const bg = white ? '#fff' : '#000', fg = white ? '#222' : CR, ic = white ? '#555' : CR;
    write(name, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.prefix.replace('-', ' ')}${title}</title>
<style>
html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:${bg};color:${fg}}
#l{position:absolute;left:0;top:0;bottom:0;width:${S.paneW}px;border-right:1.5px solid ${CR};overflow:hidden}
#lb{height:${S.bar.h}px;display:flex;align-items:center;gap:8px;padding:0 ${S.padX}px;font-size:${S.bar.font}px;${white ? 'color:#555' : ''}}${white ? '' : '#lb span:first-of-type{opacity:.7}'}.ic{margin-left:auto;display:flex;gap:${S.bar.gap}px}
#l h1{margin:0 ${S.padX}px;padding:${S.h1.pt}px 0 ${S.h1.pb}px;border-bottom:${S.h1.bw}px solid ${CR};font-size:${S.h1.size}px;line-height:${S.h1.lh}px;color:${white ? '#000' : AM}}
#li{margin-top:8px;position:relative}
.e{box-sizing:border-box;padding:0 ${S.rowPad ?? S.padX}px;display:flex;flex-direction:column;justify-content:center;border-left:4px solid transparent;overflow:hidden}
.e.on{background:${white ? '#f4f1ea' : 'rgba(245,230,200,.12)'};border-left-color:${white ? '#000' : AM}}
.m{font-size:${R.meta}px;line-height:${R.metaLh}px;color:${white ? '#666' : 'rgba(245,230,200,.6)'}}
${listCss}
#s{position:absolute;left:${S.paneW + 1}px;right:0;top:0;bottom:0;overflow:hidden;padding:${D.pad}}
#s>*{max-width:${D.max}}
#s h1{margin:0 0 6px;font-size:${D.h1}px;line-height:${D.h1lh}px;color:${white ? '#000' : AM}}.d{font-size:${D.d}px;margin:0 0 ${D.dmb}px;${white ? 'color:#777' : 'opacity:.6'}}
#s h2{margin:${D.h2mt}px 0 ${D.h2mb}px;font-size:${D.h2}px;line-height:${D.h2lh}px;color:${white ? '#000' : '#fff'}}#s p{margin:0 0 ${D.pmb}px;font-size:${D.p}px;line-height:${D.plh}px}
</style></head><body>
<div id="l"><div id="lb">${svg('chev', ic, S.bar.chev, S.bar.sw)}<span>Home</span><span class="ic">${svg('home', ic, S.bar.ico, S.bar.sw)}${svg('mag', ic, S.bar.ico, S.bar.sw)}</span></div><h1>${heading}</h1><div id="li">${listHtml}</div></div>
${sideHtml}
</body></html>
`);
  }
  // 1 consolidate (black)
  { const n = fitN(R.h);
    const rows = Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.h}px"><div class="m">${TOPICS[i % 8]} · ${back(i * 2 + (i ? 1 : 0)).s}</div><div class="t"><b>${7 - (i % 7)}</b>${ORD[i]} entry title</div></div>`).join('');
    split('consolidate', 'consolidations', false, `.t{font-size:${R.title}px;line-height:${R.titleLh}px;color:${AM}}.t b{display:inline-block;width:${R.numW}px;text-align:right;margin-right:${R.numGap}px}`, rows, 'Consolidations',
      side(false, '7&nbsp; Latest entry title', 'Published Dec 7, 2026 · data structures')); }
  // 2 decide (white)
  { const n = fitN(R.hw);
    const rows = Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.hw}px"><div class="m">${back(i * 4).y}</div><div class="t">${ORD[i]} decision title</div></div>`).join('');
    split('decide', 'decisions', true, `.t{font-size:${R.wtitle}px;line-height:${R.wtitleLh}px;font-weight:bold;color:#000}`, rows, 'Decisions', side(true, 'Latest decision title', 'Decided Dec 7, 2026')); }
  // 3 lessons (black): each lesson opens its source entry on the right
  { const TX = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt','Dolor sit amet consectetur','Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip','Duis aute irure dolor','Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia','Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium','Nemo enim ipsam voluptatem','Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet'];
    const rows = TX.slice(0, fitN(R.hl)).map((t, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${R.hl}px"><div class="t">${t}</div><div class="m">from ${TOPICS[i % 8]} · ${7 - (i % 7)}</div></div>`).join('');
    split('lessons', 'lessons', false, `.t{font-size:${R.ltitle}px;line-height:${R.ltitleLh}px;color:${AM};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`, rows, 'Lessons',
      side(false, '7&nbsp; Latest entry title', 'Source of the lesson · data structures · Dec 7, 2026')); }
  // 4 journey (black): strip and dots scale with k, as in the other layouts
  { const k = S.jr.k, pitch = Math.round(50 * k), n = fitN(pitch), pad = S.padX, sx = y => pad + 10 * k + 3.2 * k * Math.sin(y / (38 * k));
    const DT = ['Dec 7, 2026','Nov 28, 2026','Nov 2, 2026','Oct 14, 2026','Sep 3, 2026','Aug 12, 2026','Jul 1, 2026','Jun 9, 2026','May 2, 2026'];
    const pts = []; for (let y = 0; y <= n * pitch - pitch * 0.35; y += 2) pts.push(sx(y).toFixed(1) + ',' + (y + 4));
    const dots = Array.from({ length: n }, (_, i) => { const y = i * pitch + Math.round(pitch * 0.4); return `<circle cx="${sx(y).toFixed(1)}" cy="${y}" r="${(4.5 * k).toFixed(1)}" fill="${AM}" stroke="#000" stroke-width="${(2 * k).toFixed(1)}"/>`; }).join('');
    const rows = Array.from({ length: n }, (_, i) => `<div class="e${i === 0 ? ' on' : ''}" style="height:${pitch}px;padding-left:${pad + Math.round(32 * k)}px"><div class="m">${DT[i]}</div><div class="t">${ORD[i]} milestone title</div></div>`).join('');
    split('journey', 'journey', false, `.t{font-size:${R.ltitle}px;line-height:${R.ltitleLh}px;color:${AM}}#li>svg{position:absolute;left:0;top:0;z-index:1;pointer-events:none}`,
      `<svg width="${S.paneW}" height="${n * pitch}" viewBox="0 0 ${S.paneW} ${n * pitch}"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>` + rows, 'Journey',
      side(false, '7&nbsp; Latest entry title', 'Milestone · Dec 7, 2026 · data structures')); }
  // 5, 6 orbs: centred reading column
  const orb = (fill, t) => `<svg viewBox="0 0 44 44" width="${A.orb}" height="${A.orb}"><circle cx="22" cy="22" r="22" fill="${fill}"/><text x="22" y="${t.length > 1 ? 27.5 : 28}" font-size="${t.length > 1 ? 16 : 18}" font-weight="bold" text-anchor="middle" fill="#000" font-family="sans-serif">${t}</text></svg>`;
  function about(name, title, white, fill, tx, t) {
    const ic = white ? '#555' : CR, w = T.W - 2 * A.pad, bodyTop = A.top + A.orb + A.orbLine + S.h1.bw + A.after;
    const lines = s => Math.ceil(s.length * D.p * 0.46 / w); let y = bodyTop, html = '';
    for (const [h, ps] of BLOCKS) {
      const add = (h ? Math.max(D.h2mt, D.pmb) - D.pmb + D.h2lh + D.h2mb : 0) + ps.reduce((a, s) => a + lines(s) * D.plh + D.pmb, 0);
      if (html && y + add > T.H * 0.86) { const one = (h ? Math.max(D.h2mt, D.pmb) - D.pmb + D.h2lh + D.h2mb : 0) + lines(ps[0]) * D.plh + D.pmb; if (h && y + one <= T.H * 0.86) html += `<h2>${h}</h2><p>${ps[0]}</p>`; break; }
      y += add; html += (h ? `<h2>${h}</h2>` : '') + ps.map(s => `<p>${s}</p>`).join('');
    }
    write(name, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.prefix.replace('-', ' ')}${title}</title>
<style>
html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:${white ? '#fff' : '#000'};color:${white ? '#222' : CR}}
#b{position:absolute;left:${A.pad}px;right:${A.pad}px;top:0;height:${A.barH}px;display:flex;align-items:center;gap:8px;font-size:${S.bar.font}px;${white ? 'color:#555' : ''}}${white ? '' : '#b span:first-of-type{opacity:.7}'}.ic{margin-left:auto}
.hd{position:absolute;left:${A.pad}px;right:${A.pad}px;top:${A.top}px;display:flex;align-items:center;gap:${A.orbGap}px;padding-bottom:${A.orbLine}px;border-bottom:${S.h1.bw}px solid ${CR}}.hd h1{margin:0;font-size:${S.h1.size}px;line-height:${S.h1.lh}px;color:${white ? '#000' : AM}}
#c{position:absolute;left:${A.pad}px;right:${A.pad}px;top:${bodyTop}px;bottom:0;overflow:hidden}
p{margin:0 0 ${D.pmb}px;font-size:${D.p}px;line-height:${D.plh}px}h2{margin:${D.h2mt}px 0 ${D.h2mb}px;font-size:${D.h2}px;line-height:${D.h2lh}px;color:${white ? '#000' : '#fff'}}
</style></head><body>
<div id="b">${svg('chev', ic, S.bar.chev, S.bar.sw)}<span>Home</span><span class="ic">${svg('mag', ic, S.bar.ico, S.bar.sw)}</span></div>
<div class="hd">${orb(fill, tx)}<h1>${t}</h1></div><div id="c">${html}</div>
</body></html>
`);
  }
  about('about-i', 'about me', false, AM, 'I', 'About me');
  about('about-ai', 'about ai', true, CR, 'AI', 'About AI');
  console.log('built', T.prefix, 'split');
}
