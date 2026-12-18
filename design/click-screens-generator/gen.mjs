// Builds the six click-through screens (consolidate, decide, lessons, journey, about-i, about-ai) for one device size
// from that size's own tokens (read off its existing pages). Usage: node gen.mjs <size> [outDir=../../public]
// The mobile-portrait originals (public/consolidate.html ...) are the reference; every size keeps their structure and field rules.
import fs from 'fs';
const SIZES = {
  'tablet-portrait': { prefix:'tab-', W:600, H:960, padX:40,
    bar:{ h:64, font:15, chev:16, mag:26, sw:1.4 }, barW:{ h:56 },
    h1:{ size:34, lh:44, pb:16, bw:2 }, gap:10, after:16,
    row:{ pad:16, meta:14, metaLh:18, title:22, titleLh:28, tm:4, reason:17, reasonLh:24 },
    body:{ p:18, plh:29, pmb:18, h2:21, h2lh:28, h2mt:30, h2mb:8, orb:72, orbGap:16, orbLine:14 },
    jr:{ k:22/14 } },
};
const size = process.argv[2], out = process.argv[3] || new URL('../../public/', import.meta.url).pathname;
const T = SIZES[size]; if (!T) { console.error('unknown size', size); process.exit(1); }
const chev = (c, n, sw) => `<svg viewBox="0 0 12 12" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M8,2 L4,6 L8,10"/></svg>`;
const mag = (c, n, sw) => `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5,10.5 L14.5,14.5"/></svg>`;
const { bar, barW, h1, row, body: B } = T;
const AM = '#ffb000', CR = '#f5e6c8';
// white pages use the bordered bar (56 + 1 border), black pages the plain 64 bar, as the size's own pages do
const barBottom = white => white ? barW.h + 1 : bar.h;
const h1Top = white => barBottom(white) + T.gap;
const listTop = white => h1Top(white) + h1.lh + h1.pb + h1.bw + T.after;
function page(name, title, white, css, inner, extraTop = 0) {
  const bg = white ? '#fff' : '#000', fg = white ? '#222' : CR, ic = white ? '#555' : CR;
  const barCss = white
    ? `#h{position:absolute;left:0;right:0;top:0;height:${barW.h}px;border-bottom:1px solid rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;padding:0 ${T.padX}px;font-size:${bar.font}px;color:#555}`
    : `#h{position:absolute;left:${T.padX}px;right:${T.padX}px;top:0;height:${bar.h}px;display:flex;align-items:center;gap:8px;font-size:${bar.font}px}#h span:first-of-type{opacity:.7}`;
  fs.writeFileSync(`${out}${T.prefix}${name}.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.prefix.replace('-', ' ')}${title}</title>
<style>
html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:${bg};color:${fg}}
${barCss}.ic{margin-left:auto}
h1{position:absolute;left:${T.padX}px;right:${T.padX}px;top:${h1Top(white)}px;margin:0;padding-bottom:${h1.pb}px;border-bottom:${h1.bw}px solid ${CR};font-size:${h1.size}px;line-height:${h1.lh}px;color:${white ? '#000' : AM}}
#c{position:absolute;left:${T.padX}px;right:${T.padX}px;top:${listTop(white)}px;bottom:0;overflow:hidden}
.r{padding:${row.pad}px 0;border-bottom:1px solid ${white ? 'rgba(0,0,0,.12)' : 'rgba(245,230,200,.25)'}}
.m{font-size:${row.meta}px;line-height:${row.metaLh}px;${white ? 'color:#777' : 'opacity:.6'}}
${css}
</style></head><body>
<div id="h">${chev(ic, bar.chev, bar.sw)}<span>Home</span><span class="ic">${mag(ic, bar.mag, bar.sw)}</span></div>
${inner}
</body></html>
`);
}
// rows that fit to ~87% of the height, as the mobile screens do
const fit = (white, rowH) => Math.max(3, Math.floor((T.H * 0.9 - listTop(white)) / rowH));
const cyc = (a, n) => Array.from({ length: n }, (_, i) => a[i % a.length]);
const rowT = `.t{font-size:${row.title}px;line-height:${row.titleLh}px;margin:${row.tm}px 0}`;
// 1 consolidate (black)
{
  const pool = [['data structures · Dec 7','7','Latest entry title'],['system design · Dec 5','2','Second entry title'],['learning how to learn · Dec 4','3','Third entry title'],['data structures · Dec 2','6','Sixth entry title'],['UX design · Nov 30','1','First entry title'],['general effectiveness · Nov 27','4','Fourth entry title'],['testing · Nov 24','2','Second entry title'],['building · Nov 20','5','Fifth entry title'],['AI · Nov 17','1','First entry title'],['system design · Nov 12','1','First entry title']];
  const rh = row.pad * 2 + row.metaLh + row.tm * 2 + row.titleLh + 1;
  page('consolidate', 'consolidations', false, rowT + `.t{color:${AM}}.t b{display:inline-block;width:24px;text-align:right;margin-right:18px}`,
    `<h1>Consolidations</h1><div id="c">` + cyc(pool, fit(false, rh)).map(r => `<div class="r"><div class="m">${r[0]}</div><div class="t"><b>${r[1]}</b>${r[2]}</div></div>`).join('') + `</div>`);
}
// 2 decide (white)
{
  const pool = [['Dec 7, 2026','Latest decision title'],['Dec 3, 2026','Second decision title'],['Nov 28, 2026','Third decision title'],['Nov 20, 2026','Fourth decision title'],['Nov 14, 2026','Fifth decision title'],['Nov 6, 2026','Sixth decision title']];
  const rh = row.pad * 2 + row.metaLh + row.tm * 2 + row.titleLh + row.reasonLh + 1;
  page('decide', 'decisions', true, rowT + `.t{color:#000;font-weight:bold}.s{font-size:${row.reason}px;line-height:${row.reasonLh}px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
    `<h1>Decisions</h1><div id="c">` + cyc(pool, fit(true, rh)).map(r => `<div class="r"><div class="m">${r[0]}</div><div class="t">${r[1]}</div><div class="s">Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod</div></div>`).join('') + `</div>`);
}
// 3 lessons (black)
{
  const pool = [['Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt','data structures · 4'],['Dolor sit amet consectetur','system design · 2'],['Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip','learning how to learn · 3'],['Duis aute irure dolor','UX design · 1'],['Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia','testing · 2'],['Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium','building · 5'],['Nemo enim ipsam voluptatem','AI · 1']];
  page('lessons', 'lessons', false, `.t{font-size:${row.title}px;line-height:${row.titleLh}px;color:${AM};margin:0 0 ${row.tm}px}`,
    `<h1>Lessons</h1><div id="c">` + pool.map(r => `<div class="r"><div class="t">${r[0]}</div><div class="m">from ${r[1]}</div></div>`).join('') + `</div>`);
}
// 4 journey (black): strip and dots scale with k = title size / mobile title size
{
  const k = T.jr.k, pitch = Math.round(50 * k), sx = y => 16 + 3.2 * k * Math.sin(y / (38 * k));
  const n = Math.max(4, Math.floor((T.H * 0.9 - listTop(false)) / pitch));
  const pool = [['Dec 7, 2026','Latest milestone title'],['Nov 28, 2026','Second milestone title'],['Nov 2, 2026','Third milestone title'],['Oct 14, 2026','Fourth milestone title'],['Sep 3, 2026','Fifth milestone title'],['Aug 12, 2026','Sixth milestone title'],['Jul 1, 2026','Seventh milestone title'],['Jun 9, 2026','Eighth milestone title'],['May 2, 2026','Ninth milestone title']];
  const ms = cyc(pool, n), hgt = pitch * n;
  const pts = []; for (let y = 0; y <= hgt - pitch * 0.35; y += 2) pts.push(sx(y).toFixed(1) + ',' + (y + 4));
  const dots = ms.map((m, i) => { const y = i * pitch + Math.round(pitch * 0.2); return `<circle cx="${sx(y).toFixed(1)}" cy="${y}" r="${(4.5 * k).toFixed(1)}" fill="${AM}" stroke="#000" stroke-width="${(2 * k).toFixed(1)}"/>`; }).join('');
  page('journey', 'journey', false,
    `.d{font-size:${row.meta}px;line-height:${row.metaLh}px;opacity:.6}.t{font-size:${row.title}px;line-height:${row.titleLh}px;color:${AM}}.k{position:relative;height:${pitch}px;padding-left:${Math.round(32 * k + 16)}px;box-sizing:border-box}#c svg{position:absolute;left:0;top:0}`,
    `<h1>Journey</h1><div id="c"><svg width="${Math.round(32 * k)}" height="${hgt}" viewBox="0 0 ${Math.round(32 * k)} ${hgt}"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>` + ms.map(m => `<div class="k"><div class="d">${m[0]}</div><div class="t">${m[1]}</div></div>`).join('') + `</div>`);
}
// 5, 6 orbs
const orb = (fill, t, tc) => `<svg viewBox="0 0 44 44" width="${B.orb}" height="${B.orb}"><circle cx="22" cy="22" r="22" fill="${fill}"/><text x="22" y="${t.length > 1 ? 27.5 : 28}" font-size="${t.length > 1 ? 16 : 18}" font-weight="bold" text-anchor="middle" fill="${tc}" font-family="sans-serif">${t}</text></svg>`;
function about(name, title, white, fill, tx, t) {
  const top = h1Top(white);
  const css = `.hd{position:absolute;left:${T.padX}px;right:${T.padX}px;top:${top}px;display:flex;align-items:center;gap:${B.orbGap}px;padding-bottom:${B.orbLine}px;border-bottom:${h1.bw}px solid ${CR}}.hd h1{position:static;padding:0;border:0}
#c{top:${top + B.orb + B.orbLine + h1.bw + T.after}px}p{margin:0 0 ${B.pmb}px;font-size:${B.p}px;line-height:${B.plh}px;color:${white ? '#222' : CR}}h2{margin:${B.h2mt}px 0 ${B.h2mb}px;font-size:${B.h2}px;line-height:${B.h2lh}px;color:${white ? '#000' : '#fff'}}`;
  page(name, title, white, css, `<div class="hd">${orb(fill, tx, '#000')}<h1>${t}</h1></div><div id="c"><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p><h2>Ut enim ad minim</h2><p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p><p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p><h2>Excepteur sint</h2><p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p><p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p><h2>Nemo enim ipsam</h2><p>Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.</p></div>`);
}
about('about-i', 'about me', false, AM, 'I', 'About me');
about('about-ai', 'about ai', true, CR, 'AI', 'About AI');
console.log('built', size);
