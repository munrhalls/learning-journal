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
  'desktop-portrait': { prefix:'desk-', W:720, H:1280, padX:56,
    bar:{ h:56, font:15, chev:16, mag:22, sw:1.4 }, barW:{ h:48 },
    h1:{ size:32, lh:42, pb:16, bw:2 }, gap:8, after:18,
    row:{ pad:16, meta:14, metaLh:18, title:22, titleLh:28, tm:4, reason:17, reasonLh:24 },
    body:{ p:18, plh:29, pmb:18, h2:21, h2lh:28, h2mt:30, h2mb:8, orb:68, orbGap:16, orbLine:14 },
    jr:{ k:22/14 } },
  'mobile-landscape': { prefix:'land-', W:380, H:280, padX:28, land:{ barH:43 },
    bar:{ h:43, font:11, chev:12, mag:16, sw:1.5 }, barW:{ h:32 },
    h1:{ size:20, lh:26, pb:8, bw:1.5 }, gap:14, after:10,
    row:{ numW:14, numGap:12, pad:7, meta:10, metaLh:13, title:14, titleLh:18, tm:1, reason:12, reasonLh:16 },
    body:{ p:14, plh:20, pmb:12, h2:15, h2lh:20, h2mt:18, h2mb:6, orb:36, orbGap:10, orbLine:8, all:true },
    jr:{ k:1, sx:10, pad:32, top:8 } },
};
const size = process.argv[2], out = process.argv[3] || new URL('../../public/', import.meta.url).pathname;
const T = SIZES[size]; if (!T) { console.error('unknown size', size); process.exit(1); }
const chev = (c, n, sw) => `<svg viewBox="0 0 12 12" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M8,2 L4,6 L8,10"/></svg>`;
const mag = (c, n, sw) => `<svg viewBox="0 0 16 16" width="${n}" height="${n}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5,10.5 L14.5,14.5"/></svg>`;
const { bar, barW, h1, row, body: B } = T;
const AM = '#ffb000', CR = '#f5e6c8';
// white pages use the bordered bar (56 + 1 border), black pages the plain 64 bar, as the size's own pages do
const barBottom = white => (white || T.land) ? barW.h + 1 : bar.h;
const h1Top = white => barBottom(white) + T.gap;
const listTop = white => T.land ? T.land.barH + 1 : h1Top(white) + h1.lh + h1.pb + h1.bw + T.after;
function page(name, title, white, css, inner, extraTop = 0) {
  const bg = white ? '#fff' : '#000', fg = white ? '#222' : CR, ic = white ? '#555' : CR;
  let barCss = white
    ? `#h{position:absolute;left:0;right:0;top:0;height:${barW.h}px;border-bottom:1px solid rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;padding:0 ${T.padX}px;font-size:${bar.font}px;color:#555}`
    : `#h{position:absolute;left:${T.padX}px;right:${T.padX}px;top:0;height:${bar.h}px;display:flex;align-items:center;gap:8px;font-size:${bar.font}px}#h span:first-of-type{opacity:.7}`;
  let barHtml = `${chev(ic, bar.chev, bar.sw)}<span>Home</span><span class="ic">${mag(ic, bar.mag, bar.sw)}</span>`;
  if (T.land) { // landscape: list screens carry the title in the bar (its border is the hairline); reading screens use the short bar
    if (!inner.includes('class="hd"')) {
      const m = inner.match(/<h1>(.*?)<\/h1>/); inner = inner.replace(m[0], '');
      barCss = `#h{position:absolute;left:0;right:0;top:0;height:${T.land.barH}px;border-bottom:1.5px solid ${CR};display:flex;align-items:center;gap:6px;padding:0 ${T.padX}px;font-size:${bar.font}px;${white ? 'color:#555' : ''}}#h .p{${white ? '' : 'opacity:.7;'}margin-right:14px}#h h1{position:static;padding:0;border:0;font-size:${h1.size}px;line-height:normal;color:${white ? '#000' : AM}}`;
      barHtml = `${chev(ic, bar.chev, bar.sw)}<span class="p">Home</span><h1>${m[1]}</h1><span class="ic">${mag(ic, bar.mag, bar.sw)}</span>`;
    } else {
      barCss = `#h{position:absolute;left:0;right:0;top:0;height:${barW.h}px;border-bottom:1px solid ${white ? 'rgba(0,0,0,.15)' : 'rgba(245,230,200,.25)'};display:flex;align-items:center;gap:6px;padding:0 ${T.padX}px;font-size:${bar.font}px;${white ? 'color:#555' : ''}}${white ? '' : '#h span:first-of-type{opacity:.7}'}`;
    }
  }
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
<div id="h">${barHtml}</div>
${inner}
</body></html>
`);
}
// rows that fit to ~87% of the height, as the mobile screens do
const fit = (white, rowH) => Math.max(3, Math.floor((T.H * 0.9 - listTop(white)) / rowH));
const cyc = (a, n) => Array.from({ length: n }, (_, i) => a[i % a.length]);
const ORD = ['Latest','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth','Thirteenth','Fourteenth'];
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const back = days => { const d = new Date(Date.UTC(2026, 11, 7 - days)); return { s: `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`, y: `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, 2026` }; };
const TOPICS = ['data structures','system design','learning how to learn','UX design','general effectiveness','testing','building','AI'];
const rowT = `.t{font-size:${row.title}px;line-height:${row.titleLh}px;margin:${row.tm}px 0}`;
// 1 consolidate (black)
{
  const rh = row.pad * 2 + row.metaLh + row.tm * 2 + row.titleLh + 1;
  const pool = Array.from({ length: 14 }, (_, i) => [`${TOPICS[i % 8]} · ${back(i * 2 + (i ? 1 : 0)).s}`, String(7 - (i % 7)), `${ORD[i]} entry title`]);
  page('consolidate', 'consolidations', false, rowT + `.t{color:${AM}}.t b{display:inline-block;width:${row.numW ?? 24}px;text-align:right;margin-right:${row.numGap ?? 18}px}`,
    `<h1>Consolidations</h1><div id="c">` + pool.slice(0, fit(false, rh)).map(r => `<div class="r"><div class="m">${r[0]}</div><div class="t"><b>${r[1]}</b>${r[2]}</div></div>`).join('') + `</div>`);
}
// 2 decide (white)
{
  const rh = row.pad * 2 + row.metaLh + row.tm * 2 + row.titleLh + row.reasonLh + 1;
  const pool = Array.from({ length: 14 }, (_, i) => [back(i * 4).y, `${ORD[i]} decision title`]);
  page('decide', 'decisions', true, rowT + `.t{color:#000;font-weight:bold}.s{font-size:${row.reason}px;line-height:${row.reasonLh}px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
    `<h1>Decisions</h1><div id="c">` + pool.slice(0, fit(true, rh)).map(r => `<div class="r"><div class="m">${r[0]}</div><div class="t">${r[1]}</div><div class="s">Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod</div></div>`).join('') + `</div>`);
}
// 3 lessons (black)
{
  const TX = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt','Dolor sit amet consectetur','Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip','Duis aute irure dolor','Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia','Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium','Nemo enim ipsam voluptatem','Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet','At vero eos et accusamus et iusto odio dignissimos','Temporibus autem quibusdam','Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis','Nam libero tempore'];
  const w = T.W - 2 * T.padX; let y = listTop(false), rows = '';
  TX.forEach((t, i) => { const ln = Math.ceil(t.length * row.title * 0.46 / w), hh = row.pad * 2 + ln * row.titleLh + row.tm + row.metaLh + 1; if (rows && y + hh > T.H * 0.9) return; y += hh; rows += `<div class="r"><div class="t">${t}</div><div class="m">from ${TOPICS[i % 8]} · ${7 - (i % 7)}</div></div>`; });
  page('lessons', 'lessons', false, `.t{font-size:${row.title}px;line-height:${row.titleLh}px;color:${AM};margin:0 0 ${row.tm}px}`,
    `<h1>Lessons</h1><div id="c">${rows}</div>`);
}
// 4 journey (black): strip and dots scale with k = title size / mobile title size
{
  const k = T.jr.k, pitch = Math.round(50 * k), sx = y => (T.jr.sx ?? 16) + 3.2 * k * Math.sin(y / (38 * k));
  const jt = T.jr.top ?? 0, n = Math.max(4, Math.floor((T.H * 0.9 - listTop(false) - jt) / pitch));
  const DT = ['Dec 7, 2026','Nov 28, 2026','Nov 2, 2026','Oct 14, 2026','Sep 3, 2026','Aug 12, 2026','Jul 1, 2026','Jun 9, 2026','May 2, 2026','Mar 18, 2026','Feb 6, 2026','Jan 11, 2026'];
  const ms = DT.slice(0, n).map((d, i) => [d, `${ORD[i]} milestone title`]), hgt = pitch * n;
  const pts = []; for (let y = 0; y <= hgt - pitch * 0.35; y += 2) pts.push(sx(y).toFixed(1) + ',' + (y + 4));
  const dots = ms.map((m, i) => { const y = i * pitch + Math.round(pitch * 0.2); return `<circle cx="${sx(y).toFixed(1)}" cy="${y}" r="${(4.5 * k).toFixed(1)}" fill="${AM}" stroke="#000" stroke-width="${(2 * k).toFixed(1)}"/>`; }).join('');
  page('journey', 'journey', false,
    `.d{font-size:${row.meta}px;line-height:${row.metaLh}px;opacity:.6}.t{font-size:${row.title}px;line-height:${row.titleLh}px;color:${AM}}.k{position:relative;height:${pitch}px;padding-left:${T.jr.pad ?? Math.round(32 * k + 16)}px;box-sizing:border-box}#c svg{position:absolute;left:0;top:0}#c{top:${listTop(false) + jt}px}`,
    `<h1>Journey</h1><div id="c"><svg width="${Math.round(32 * k)}" height="${hgt}" viewBox="0 0 ${Math.round(32 * k)} ${hgt}"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>` + ms.map(m => `<div class="k"><div class="d">${m[0]}</div><div class="t">${m[1]}</div></div>`).join('') + `</div>`);
}
// 5, 6 orbs
const orb = (fill, t, tc) => `<svg viewBox="0 0 44 44" width="${B.orb}" height="${B.orb}"><circle cx="22" cy="22" r="22" fill="${fill}"/><text x="22" y="${t.length > 1 ? 27.5 : 28}" font-size="${t.length > 1 ? 16 : 18}" font-weight="bold" text-anchor="middle" fill="${tc}" font-family="sans-serif">${t}</text></svg>`;
// body text blocks, added until the screen is about 82% full (mobile about screens end near 80%; 0.46 em is the measured mean glyph width)
const BLOCKS = [[null,['Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']],
 ['Ut enim ad minim',['Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.','Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.']],
 ['Excepteur sint',['Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.','Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.']],
 ['Nemo enim ipsam',['Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.','Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.']],
 ['At vero eos',['At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti.','Et harum quidem rerum facilis est et expedita distinctio nam libero tempore, cum soluta nobis est eligendi.']],
 ['Temporibus autem',['Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.','Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias.']]];
function aboutBody(startY) {
  const w = T.W - 2 * T.padX, lines = t => Math.ceil(t.length * B.p * 0.46 / w);
  let y = startY, html = '';
  for (const [h, ps] of BLOCKS) {
    const add = (h ? Math.max(B.h2mt, B.pmb) - B.pmb + B.h2lh + B.h2mb : 0) + ps.reduce((a, t) => a + lines(t) * B.plh + B.pmb, 0);
    if (!B.all && html && y + add > T.H * 0.86) {
      const one = (h ? Math.max(B.h2mt, B.pmb) - B.pmb + B.h2lh + B.h2mb : 0) + lines(ps[0]) * B.plh + B.pmb;
      if (h && y + one <= T.H * 0.86) html += `<h2>${h}</h2><p>${ps[0]}</p>`; // last block: heading and its first paragraph only
      break;
    }
    y += add; html += (h ? `<h2>${h}</h2>` : '') + ps.map(t => `<p>${t}</p>`).join('');
  }
  return html;
}
function about(name, title, white, fill, tx, t) {
  const top = h1Top(white);
  const css = `.hd{position:absolute;left:${T.padX}px;right:${T.padX}px;top:${top}px;display:flex;align-items:center;gap:${B.orbGap}px;padding-bottom:${B.orbLine}px;border-bottom:${h1.bw}px solid ${CR}}.hd h1{position:static;padding:0;border:0}
#c{top:${top + B.orb + B.orbLine + h1.bw + T.after}px}p{margin:0 0 ${B.pmb}px;font-size:${B.p}px;line-height:${B.plh}px;color:${white ? '#222' : CR}}h2{margin:${B.h2mt}px 0 ${B.h2mb}px;font-size:${B.h2}px;line-height:${B.h2lh}px;color:${white ? '#000' : '#fff'}}`;
  page(name, title, white, css, `<div class="hd">${orb(fill, tx, '#000')}<h1>${t}</h1></div><div id="c">${aboutBody(top + B.orb + B.orbLine + h1.bw + T.after)}</div>`);
}
about('about-i', 'about me', false, AM, 'I', 'About me');
about('about-ai', 'about ai', true, CR, 'AI', 'About AI');
console.log('built', size);
