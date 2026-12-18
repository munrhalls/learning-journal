// Builds the long-title variants (and the wide sizes' journal-entry page) from each size's own base pages, so the
// base look is untouched: a list title wraps to 2 lines then "...", the number stays on top, an entry title wraps in full.
// Usage: node long.mjs <size>   (writes into ../../public/)
import fs from 'fs';
const PUB = new URL('../../public/', import.meta.url).pathname;
const SIZES = {
  'mobile-landscape': { p: 'land-', kind: 'single' }, 'tablet-portrait': { p: 'tab-', kind: 'single' }, 'desktop-portrait': { p: 'desk-', kind: 'single' },
  'tablet-landscape': { p: 'tabl-', kind: 'wide' }, 'desktop-landscape': { p: 'deskl-', kind: 'wide' }, 'large-desktop': { p: 'deskxl-', kind: 'xl' },
};
const size = process.argv[2], C = SIZES[size]; if (!C) { console.error('unknown size'); process.exit(1); }
const rd = n => fs.readFileSync(`${PUB}${C.p}${n}.html`, 'utf8'), wr = (n, s) => fs.writeFileSync(`${PUB}${C.p}${n}.html`, s);
const L1 = 'A much longer entry title that wraps onto a second line', L2 = 'An extremely long entry title that keeps going and going past two lines so it is cut with an ellipsis', LH = 'A much longer entry title that wraps onto several lines';
const CLAMP = 'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden';
const addCss = (s, css) => s.replace('</style>', css + '\n</style>');
// row rule: keep the base row height for one-line rows, grow for two lines, number stays on top
function rowCss(s, sel) {
  const m = s.match(new RegExp(sel.replace(/[.#]/g, '\\$&') + '\\{height:(\\d+)px;[^}]*?font-size:(\\d+)px'));
  if (!m) throw new Error('row rule not found for ' + sel);
  const H = +m[1], fs_ = +m[2], lh = Math.round(fs_ * 1.2), pad = Math.round((H - lh) / 2);
  return `${sel}{height:auto;min-height:${H}px;box-sizing:border-box;align-items:flex-start;padding-top:${pad}px;padding-bottom:${pad}px;line-height:${lh}px}${sel} b{flex:none}${sel} span.tt{${CLAMP}}`;
}
const titles = { 7: L1, 5: L2 };
// 1 topic-long
{
  let s = rd('topic');
  const sel = C.kind === 'xl' ? '#m .e' : C.kind === 'wide' ? '#l li' : 'li';
  const re = C.kind === 'xl' ? /(<div class="e(?: on)?"><b>)(\d+)(<\/b>)([^<]*)(<\/div>)/g : /(<li(?: class="on")?><b>)(\d+)(<\/b>)([^<]*)(<\/li>)/g;
  s = s.replace(re, (_, a, n, b, t, e) => { const tt = titles[n] ?? (C.kind !== 'single' && n === '4' ? LH : t); return `${a}${n}${b}<span class="tt">${tt}</span>${e}`; });
  s = addCss(s, rowCss(s, sel));
  if (C.kind !== 'single') s = s.replace(/(<div id="s">(?:<div>)?<h1>)4&nbsp; Fourth entry title(<\/h1>)/, `$14&nbsp; ${LH}$2`);
  wr('topic-long', s);
}
// 2 entry-long (single-pane sizes only; the wide sizes show the long title in the right pane of topic-long)
if (C.kind === 'single') wr('entry-long', rd('entry').replace('<h1>4&nbsp; Fourth entry title</h1>', `<h1>4&nbsp; ${LH}</h1>`));
// 3 search-results-long
{
  let s = rd('search-results'), i = 0;
  const long = [`4&nbsp; ${L1}`, `2&nbsp; ${L2}`, 'A longer journal title that also wraps to two lines'];
  s = s.replace(/class="t">[^<]*</g, m => (i < 3 ? `class="t">${long[i++]}<` : m));
  wr('search-results-long', addCss(s, `.t{${CLAMP}}`));
}
// 4 journal-entry (wide sizes): the journal split view with the second entry open
if (C.kind !== 'single') {
  let s = rd('journal'), n = 0;
  s = s.replace(/<div class="e( j)?( on)?">/g, (m, j) => { n++; return `<div class="e${j || ''}${n === 2 ? ' on' : ''}">`; });
  s = s.replace('<h1>Latest journal title</h1><div class="d">Dec 7, 2026</div>', '<h1>Second journal title</h1><div class="d">Dec 3, 2026</div>');
  if (!s.includes('Second journal title</h1>')) throw new Error('journal heading not found');
  wr('journal-entry', s);
}
console.log('built long-title pages for', size);
