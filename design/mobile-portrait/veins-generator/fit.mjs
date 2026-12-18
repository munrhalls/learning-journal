// Fit generator: builds public/landing-fit.html from public/index.html.
// The landing is rigid art on one elastic seam. Width is fixed at 280 design units (screen width / 280 = scale).
// Height H' = screen height / scale. Extra E = H' - 380.
//   top group (title, topics, consolidate arrow, Lessons horn, orbs)  stays put
//   seam between y 212 and 262 stretches by E (smoothstep, so the tangent never kinks)
//   bottom group (decide arrow, Journey corner, Learning journal button) moves down by E
//   journal entries: one more per 40 units of E (list grows, ornaments do not)
// Wider than 3:4 (0.737) the drawing keeps its approved size: it never compresses.
// Usage: node fit.mjs [in.html] [out.html]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const inp = process.argv[2] || path.join(root, 'public/index.html');
const out = process.argv[3] || path.join(root, 'public/landing-fit.html');
let h = fs.readFileSync(inp, 'utf8');
const rep = (a, b) => { if (h.split(a).length !== 2) throw new Error('not unique: ' + a.slice(0, 60)); h = h.replace(a, () => b); };

// 1. seam, flattened (same curve the page already draws)
const SEAM = 'M0,372 C30,340 70,300 85,250 S120,200 132,176 S180,120 200,90 S255,40 280,0';
const nums = s => s.match(/-?[\d.]+/g).map(Number);
const segs = SEAM.match(/[MCS][^MCS]*/g);
let cur, c2, pts = [];
for (const s of segs) {
  const n = nums(s);
  if (s[0] === 'M') { cur = [n[0], n[1]]; pts.push(cur); continue; }
  let c1, b, e;
  if (s[0] === 'C') { c1 = [n[0], n[1]]; b = [n[2], n[3]]; e = [n[4], n[5]]; }
  else { c1 = [2 * cur[0] - c2[0], 2 * cur[1] - c2[1]]; b = [n[0], n[1]]; e = [n[2], n[3]]; }
  for (let i = 1; i <= 120; i++) { const t = i / 120, u = 1 - t;
    pts.push([u*u*u*cur[0] + 3*u*u*t*c1[0] + 3*u*t*t*b[0] + t*t*t*e[0], u*u*u*cur[1] + 3*u*u*t*c1[1] + 3*u*t*t*b[1] + t*t*t*e[1]]); }
  cur = e; c2 = b;
}
const P = a => a.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
rep(`<path d="${SEAM} L0,0 Z" fill="#000"/>`, `<polygon id="sf" points="${P(pts)} 0,0" fill="#000"/>`);
rep(`<path d="${SEAM}" fill="none" stroke="#f5e6c8" stroke-width="6.5" stroke-linecap="round"/>`,
    `<polyline id="ss" points="${P(pts)}" fill="none" stroke="#f5e6c8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`);
// 2. veins follow the seam
const v0 = h.indexOf('<!-- veins -->'), v1 = h.indexOf('<!-- /veins -->');
h = h.slice(0, v0) + h.slice(v0, v1).replaceAll('<polyline ', '<polyline data-w ') + h.slice(v1);
// 3. rigid bottom group
const d0 = h.indexOf('  <!-- Decide arrow'), d1 = h.indexOf('  <!-- Lessons horn');
h = h.slice(0, d0) + '  <g class="b">\n' + h.slice(d0, d1) + '  </g>\n' + h.slice(d1);
rep(/  <g font-size="4\.7"[^\n]*<\/g>\n/.exec(h)[0], '  <g class="b">\n' + /  <g font-size="4\.7"[^\n]*<\/g>\n/.exec(h)[0] + '  </g>\n');
rep('<use href="#up" x="248" y="337" color="#000"/>', '<g class="b"><use href="#up" x="248" y="337" color="#000"/></g>');
rep('    <text x="118" y="350" font-size="16" font-weight="bold">Learning journal</text>\n', '');
rep('</svg>', '  <g class="b"><text x="118" y="350" font-size="16" font-weight="bold" fill="#000">Learning journal</text></g>\n  <g id="more"></g>\n</svg>');
// 4. page shell
rep('svg { display: block; width: 280px; height: 380px; font-family: sans-serif; }', 'svg { display: block; width: 100%; height: auto; font-family: sans-serif; }');
rep('<svg viewBox="0 0 280 380" width="280" height="380">', '<svg id="s" viewBox="0 0 280 380">');
rep('<rect width="280" height="380" fill="#fff"/>', '<rect id="bg" width="280" height="380" fill="#fff"/>');
rep('<title>sandbox</title>', '<title>landing fit</title>');
const js = `<script>
(function () {
  var W = 280, Y1 = 212, Y2 = 262, MIN = 380, S = document.getElementById('s');
  var NS = 'http://www.w3.org/2000/svg';
  var D = ['Nov 24, 2026','Nov 19, 2026','Nov 15, 2026','Nov 10, 2026','Nov 6, 2026','Nov 1, 2026','Oct 27, 2026','Oct 22, 2026','Oct 18, 2026'];
  var T = ['Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'];
  function dense(a) { var o = [a[0]]; for (var i = 1; i < a.length; i++) { var p = a[i - 1], q = a[i];
      if (Math.max(p[1], q[1]) > Y1 && Math.min(p[1], q[1]) < Y2) { var n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5);
        for (var k = 1; k < n; k++) o.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }
      o.push(q); } return o; }
  var items = [].slice.call(document.querySelectorAll('#sf,#ss,[data-w]')).map(function (el) {
    return { el: el, p: dense(el.getAttribute('points').trim().split(/\\s+/).map(function (s) { return s.split(',').map(Number); })), tail: el.id === 'sf' ? ' 0,0' : '' }; });
  var grads = [].slice.call(document.querySelectorAll('linearGradient[id^=vn]')).map(function (g) { return { g: g, a: +g.getAttribute('y1'), b: +g.getAttribute('y2') }; });
  function f(y, E) { if (y <= Y1) return y; if (y >= Y2) return y + E; var t = (y - Y1) / (Y2 - Y1); return y + E * t * t * (3 - 2 * t); }
  function fit() {
    var s = innerWidth / W, Hp = Math.max(MIN, innerHeight / s), E = Hp - 380;
    S.setAttribute('viewBox', '0 0 ' + W + ' ' + Hp.toFixed(2));
    document.getElementById('bg').setAttribute('height', Hp.toFixed(2));
    items.forEach(function (it) { it.el.setAttribute('points', it.p.map(function (p) { return p[0].toFixed(2) + ',' + f(p[1], E).toFixed(2); }).join(' ') + it.tail); });
    grads.forEach(function (o) { o.g.setAttribute('y1', f(o.a, E).toFixed(2)); o.g.setAttribute('y2', f(o.b, E).toFixed(2)); });
    [].forEach.call(document.querySelectorAll('.b'), function (g) { g.setAttribute('transform', 'translate(0,' + E.toFixed(2) + ')'); });
    var m = document.getElementById('more'); m.textContent = '';
    var extra = Math.max(0, Math.floor(E / 40));
    for (var i = 0; i < extra && i < D.length; i++) {
      [[D[i], 230 + 40 * (i + 3), '#666', 10], [T[i] + ' journal title', 244 + 40 * (i + 3), '#000', 13]].forEach(function (r) {
        var t = document.createElementNS(NS, 'text'); t.setAttribute('x', 116); t.setAttribute('y', r[1]); t.setAttribute('fill', r[2]); t.setAttribute('font-size', r[3]); t.textContent = r[0]; m.appendChild(t); }); }
  }
  addEventListener('resize', fit); fit();
})();
</script>
`;
rep('</body>', js + '</body>');
fs.writeFileSync(out, h);
console.log('wrote', out, (h.length / 1024).toFixed(0) + ' KB');
