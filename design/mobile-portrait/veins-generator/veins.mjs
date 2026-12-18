// Gives the four cream divider lines of a landing page (Journey branch, the two Lessons-horn lines, the seam) the "vein" look:
//  - outside: fine strands along both sides at growing distance, thinner and fainter the farther out, each fading in and out
//    along its length; cream on the black side, a deeper beige on the white side so they read;
//  - inside: the flat beige middle gets a luminous ridge that glints (thicker and brighter in places, flickering along the
//    line) and a few fibres, so the middle carries the same vein look as the strands.
// The cream core keeps its approved width. Everything scales with the core's own stroke width (6.5 on the mobile portrait
// landing; 4.68 to 20 on the other sizes). Which side of each line is black is read off a render of the page.
// Idempotent: rewrites the block between the <!-- veins --> markers.
// Usage: node veins.mjs [page=../../../public/index.html]     (env VEINS_TMP = scratch folder for the render)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
const ROOT = new URL('../../../', import.meta.url).pathname;
const PAGE = path.resolve(process.argv[2] || ROOT + 'public/index.html');
const TMP = process.env.VEINS_TMP || os.tmpdir();
const MARK = /\n?  <!-- veins -->[\s\S]*?<!-- \/veins -->\n?/;
let html = fs.readFileSync(PAGE, 'utf8').replace(MARK, '\n');
fs.writeFileSync(PAGE, html);                                   // render the page without veins to read the sides
const CREAM = '#f5e6c8', BEIGE = '#e2cd9f', SEEDS = [23, 37, 41, 11];   // branch, Lessons top, Lessons bottom, seam (document order)
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function samplePath(d, step) {
  const tk = d.replace(/,/g, ' ').match(/[MCS]|-?\d*\.?\d+/g); let i = 0, cur = [0, 0], c2 = null, pts = [];
  const num = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    const cmd = tk[i++];
    if (cmd === 'M') { cur = [num(), num()]; pts.push(cur); c2 = null; continue; }
    const seg = () => {
      let c1, p2, p;
      if (cmd === 'C') { c1 = [num(), num()]; p2 = [num(), num()]; p = [num(), num()]; }
      else { c1 = c2 ? [2 * cur[0] - c2[0], 2 * cur[1] - c2[1]] : cur; p2 = [num(), num()]; p = [num(), num()]; }
      for (let k = 1; k <= 24; k++) { const t = k / 24, u = 1 - t; pts.push([u*u*u*cur[0] + 3*u*u*t*c1[0] + 3*u*t*t*p2[0] + t*t*t*p[0], u*u*u*cur[1] + 3*u*u*t*c1[1] + 3*u*t*t*p2[1] + t*t*t*p[1]]); }
      cur = p; c2 = p2;
    };
    seg(); while (i < tk.length && /^-?\d|^\./.test(tk[i])) seg();
  }
  const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const out = []; let j = 1;
  for (let s = 0; s <= L[L.length - 1]; s += step) { while (j < L.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1); out.push([pts[j - 1][0] + f * (pts[j][0] - pts[j - 1][0]), pts[j - 1][1] + f * (pts[j][1] - pts[j - 1][1])]); }
  return out;
}
const re = /<path d="([^"]*)" fill="none" stroke="#f5e6c8" stroke-width="([0-9.]+)" stroke-linecap="round"\/>/g;
const lines = []; let m;
while ((m = re.exec(html))) lines.push({ d: m[1], w: parseFloat(m[2]), end: m.index + m[0].length });
if (lines.length !== 4) throw new Error('expected 4 cream divider paths, found ' + lines.length);
for (const L of lines) {
  L.s = L.w / 6.5; L.P = samplePath(L.d, 2 * L.s); L.n = L.P.length;
  L.tan = k => { const a = L.P[Math.max(0, k - 1)], b = L.P[Math.min(L.n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
}
// which side (+normal = (-ty, tx)) of each line is black: sample the render 6 core-widths... at +-7 s from the line
const vb = html.match(/<svg[^>]*viewBox="0 0 (\d+) (\d+)"/), W = +vb[1], H = +vb[2];
const png = path.join(TMP, 'veins-sides-' + path.basename(PAGE) + '.png');
execFileSync('node', [ROOT + '.claude/skills/design-loop/shot.mjs', '/' + path.basename(PAGE), String(W), String(H), png, '1'], { cwd: ROOT, stdio: 'pipe' });
const probes = lines.map(L => [0.2, 0.35, 0.5, 0.65, 0.8].flatMap(f => { const k = Math.floor((L.n - 1) * f), [tx, ty] = L.tan(k); return [1, -1].map(sd => [Math.round(L.P[k][0] - ty * sd * 7 * L.s), Math.round(L.P[k][1] + tx * sd * 7 * L.s), sd]); }));
const lum = JSON.parse(execFileSync('python3', ['-I', '-c', 'import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("L");w,h=im.size;P=json.loads(sys.argv[2])\nprint(json.dumps([[im.getpixel((min(max(x,0),w-1),min(max(y,0),h-1))) for x,y,s in L] for L in P]))', png, JSON.stringify(probes)]).toString());
lines.forEach((L, i) => { let plus = 0, minus = 0; probes[i].forEach(([, , sd], j) => { if (lum[i][j] < 90) (sd === 1 ? plus++ : minus++); }); L.plusBlack = plus > minus; });
let defs = '', body = '', core = '', gid = 0;
[3, 0, 1, 2].forEach(li => {                                       // seam first, then branch and the two Lessons lines
  const Ln = lines[li], { P, n, s, tan } = Ln, R = rng(SEEDS[li]);
  for (const side of [1, -1]) {
    const black = (side === 1) === Ln.plusBlack, col = black ? CREAM : BEIGE;
    for (let q = 0; q < 8; q++) {
      const d0 = (3.9 + q * 0.85 + R() * 0.25) * s, w = (0.95 - q * 0.07) * s, peak = (black ? 0.62 : 0.78) * Math.pow(1 - q / 9, 1.35) + 0.07;
      const cover = Math.min(1, 0.95 - q * 0.06 + R() * 0.1), a = Math.floor((n - 1) * (1 - cover) * R() * 1.6), b = Math.min(n - 1, a + Math.floor((n - 1) * cover));
      if (b - a < 12) continue;
      const ph = R() * 6.28, fr = 0.05 + R() * 0.05, am = (0.35 + R() * 0.45) * s, pt = [];
      for (let k = a; k <= b; k++) { const [tx, ty] = tan(k), off = side * (d0 + am * Math.sin(k * fr * 2 + ph)); pt.push([(P[k][0] - ty * off).toFixed(1), (P[k][1] + tx * off).toFixed(1)]); }
      const id = 'vn' + gid++, [x1, y1] = pt[0], [x2, y2] = pt[pt.length - 1];
      defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.28" stop-color="${col}" stop-opacity="${peak.toFixed(2)}"/><stop offset="0.72" stop-color="${col}" stop-opacity="${peak.toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
      body += `<polyline points="${pt.map(p => p.join(',')).join(' ')}" stroke="url(#${id})" stroke-width="${w.toFixed(2)}"/>`;
    }
  }
  // core: luminous ridge (8 s px links, overlapping by one sample) and fibres
  const ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28];
  const nz = (k, o) => 0.5 + 0.5 * (0.5 * Math.sin(k * 0.065 + ph[o]) + 0.3 * Math.sin(k * 0.17 + ph[o + 1]) + 0.2 * Math.sin(k * 0.43 + ph[o + 2]));
  const at = (k, off) => { const [tx, ty] = tan(k); return [(P[k][0] - ty * off).toFixed(1), (P[k][1] + tx * off).toFixed(1)]; };
  for (let k = 0; k + 5 < n; k += 4) {
    const kk = k + 2, wob = 0.45 * s * Math.sin(kk * 0.11 + ph[0]), w = (1.5 + 1.7 * Math.pow(nz(kk, 0), 1.2)) * s, o = 0.22 + 0.62 * Math.pow(nz(kk, 3), 2.1);
    const edge = Math.min(1, Math.min(k, n - 6 - k) / 14);
    core += `<polyline points="${[0, 1, 2, 3, 4, 5].map(q => at(k + q, wob).join(',')).join(' ')}" stroke="#fff7e2" stroke-width="${w.toFixed(2)}" stroke-opacity="${(o * edge).toFixed(2)}"/>`;
  }
  for (const [off, col, w, pk] of [[-2.5, '#dcc592', 0.7, 0.5], [2.5, '#dcc592', 0.7, 0.5], [-1.15, '#fffbf1', 0.45, 0.6], [1.15, '#fffbf1', 0.45, 0.6]]) {
    for (let rep = 0; rep < 2; rep++) {
      const a = Math.floor((n - 1) * (rep ? 0.5 + R() * 0.1 : R() * 0.1)), b = Math.min(n - 1, a + Math.floor((n - 1) * (0.42 + R() * 0.12)));
      if (b - a < 10) continue;
      const pt = []; for (let k = a; k <= b; k++) pt.push(at(k, (off + 0.3 * Math.sin(k * 0.13 + ph[4] + rep)) * s));
      const id = 'vc' + gid++, [x1, y1] = pt[0], [x2, y2] = pt[pt.length - 1];
      defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.3" stop-color="${col}" stop-opacity="${pk}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${pk}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
      core += `<polyline points="${pt.map(p => p.join(',')).join(' ')}" stroke="url(#${id})" stroke-width="${+(w * s).toFixed(2)}"/>`;
    }
  }
});
const block = `  <!-- veins -->\n  <defs>${defs}</defs>\n  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g>\n  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${core}</g>\n  <!-- /veins -->\n`;
const cut = html.indexOf('\n', lines[3].end) + 1;
fs.writeFileSync(PAGE, html.slice(0, cut) + block + html.slice(cut));
console.log(path.basename(PAGE), 'veins written:', gid, 'strands; black sides (+normal):', lines.map(L => L.plusBlack ? '+' : '-').join(''), 'widths', lines.map(L => L.w).join('/'));
