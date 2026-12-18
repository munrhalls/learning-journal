// The "time" lens of the landing: the overlap of the I and AI circles becomes black, with a miniature starfield and a
// miniature sinusoid strip running through its middle (a small version of the Journey corner: white strip, upright letters)
// carrying the word "TIME" (all caps). Tapping the circles' section opens it enlarged (see landing-orbs-open.html); the lens leads to
// the Time screen, the I and the AI to their own screens.
// Reads the I and AI circles from the page; everything scales with the circle radius (20 on the mobile portrait landing).
// Idempotent: rewrites the block between the <!-- time-lens --> markers and sets the lens fill to black.
// Usage: node timelens.mjs [page=../../../public/index.html]
import fs from 'fs';
const PAGE = process.argv[2] ? new URL(process.argv[2], 'file://' + process.cwd() + '/').pathname : new URL('../../../public/index.html', import.meta.url).pathname;
let html = fs.readFileSync(PAGE, 'utf8').replace(/\n?  <!-- time-lens -->[\s\S]*?<!-- \/time-lens -->\n?/, '\n');
const im = html.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#ffb000"\/>\s*<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#fff"\/>/);
if (!im) throw new Error('I and AI circles not found');
const cxI = +im[1], cy = +im[2], r = +im[3], cxA = +im[4], sc = r / 20, mx = (cxI + cxA) / 2;
const lensRe = /(<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill=")#(?:f5e6c8|000)(" clip-path="url\(#L\)"\/>)/;
if (!lensRe.test(html)) throw new Error('lens circle not found');
html = html.replace(lensRe, '$1#000$2');
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(77), f = n => +n.toFixed(2);
// geometry: the lens runs between its two tips (where the circles' arcs meet); the strip runs tip to tip along a sinusoid
// of one and a half periods whose ends are shifted off the tips sideways by 10% of the lens width, in opposite directions,
// so it empties at both ends like a river mouth. Its ends carry only a hint of the Lessons stripe's dry-brush fray: bristles
// packed edge to edge (no gaps), fading to 95% opacity, ends 7% ragged (the first version was 90% stronger and read as dots).
const dC = cxA - cxI, half = Math.sqrt(r * r - (dC / 2) * (dC / 2)), yT = cy - half, yB = cy + half, Lh = 2 * half;
const shift = 0.1 * (2 * r - dC), W = 6 * sc;       // 10% of the lens width: the curve is half as deep as the 20% version
const sx = y => mx + shift * Math.cos(3 * Math.PI * (y - yT) / Lh);
const T = t => yT + t * Lh;
const centre = (t0, t1, off = 0) => {                                                  // points along the sinusoid (offset sideways by off), t = 0 top tip .. 1 bottom tip
  const pts = [], n = Math.max(4, Math.ceil((t1 - t0) * Lh / (0.4 * sc)));
  for (let k = 0; k <= n; k++) {
    const t = t0 + (t1 - t0) * k / n, y = T(t), dx = -shift * 3 * Math.PI / Lh * Math.sin(3 * Math.PI * t), len = Math.hypot(dx, 1);
    pts.push([sx(y) + off * (1 / len), y - off * (dx / len)]);
  }
  return pts;
};
const poly = pts => pts.map(([x, y]) => f(x) + ',' + f(y)).join(' ');
const line = centre(0, 1);
const inLens = (x, y, m) => Math.hypot(x - cxI, y - cy) < r - m && Math.hypot(x - cxA, y - cy) < r - m;
const stars = [];
for (const [rad, op, n] of [[0.58, 1, 4], [0.44, 0.8, 4], [0.33, 0.55, 4]]) {
  for (let tries = 0; tries < 6000 && stars.filter(s => s[2] === rad).length < n; tries++) {
    const x = mx + (R() - 0.5) * 20 * sc, y = cy + (R() - 0.5) * 36 * sc;
    if (!inLens(x, y, 1.3 * sc)) continue;
    if (Math.min(...line.map(([lx, ly]) => Math.hypot(x - lx, y - ly))) < (W / 2 + 1.5 * sc)) continue;   // clear of the strip
    if (stars.some(s => Math.hypot(x - s[0], y - s[1]) < 3.2 * sc)) continue;
    stars.push([x, y, rad, op]);
  }
}
// strip: the body fades gently toward each tip (the Lessons stripe's fade, at a gentle strength: down to 12% opacity at the tip)
// and fine tapered bristle lines of different lengths run on past the fade, fanning slightly, each fading out along its length.
const GENTLE = 0.12, stops = [[0, GENTLE], [0.06, 0.2], [0.13, 0.45], [0.21, 0.8], [0.3, 1], [0.7, 1], [0.79, 0.8], [0.87, 0.45], [0.94, 0.2], [1, GENTLE]];
let grads = `<linearGradient id="tb" gradientUnits="userSpaceOnUse" x1="0" y1="${f(yT)}" x2="0" y2="${f(yB)}">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="#fff" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
let bristles = '';
const NB = 10;
for (const end of ['t', 'b']) {
  for (let i = 0; i < NB; i++) {
    const off0 = ((i + 0.5) / NB - 0.5) * W * 0.92 + (R() - 0.5) * 0.25 * sc;                    // across the strip
    const tA = end === 't' ? 0.34 : 0.66, reach = 0.5 + 0.5 * R(), tB = end === 't' ? tA * (1 - reach) : tA + (1 - tA) * reach;
    const n = 40, pts = [];
    for (let k = 0; k <= n; k++) {
      const t = tA + (tB - tA) * k / n, prog = k / n, o = off0 * (1 + 0.35 * prog);              // fans slightly toward the tip
      const [x, y] = centre(t, t, o)[0]; pts.push([x, y]);
    }
    const id = `tg${end}${i}`, [xa, ya] = pts[0], [xb, yb] = pts[n], op = 0.55 + 0.4 * R();
    grads += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(xa)}" y1="${f(ya)}" x2="${f(xb)}" y2="${f(yb)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.25" stop-color="#fff" stop-opacity="${f(op)}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    bristles += `<polyline points="${poly(pts)}" stroke="url(#${id})" stroke-width="${f((0.22 + 0.14 * R()) * sc)}" stroke-linecap="round"/>`;
  }
}
const bodyPts = centre(0, 1);
const word = ['T', 'I', 'M', 'E'], fs3 = 3 * sc, ys = [-9.6, -3.2, 3.2, 9.6];   // evenly spaced down the strip's centre line, T high and e low, so the word reads as one harmonious column
const letters = word.map((ch, i) => { const y = cy + ys[i] * sc; return `<text x="${f(sx(y))}" y="${f(y + 1.15 * sc)}">${ch}</text>`; }).join('');
const block = `  <!-- time-lens -->\n` +
  `  <clipPath id="M"><circle cx="${cxA}" cy="${cy}" r="${r}"/></clipPath>\n` +
  `  <defs>${grads}</defs>\n` +
  `  <g clip-path="url(#L)"><g clip-path="url(#M)">\n` +
  `    <g id="stars3">${stars.map(([x, y, rad, op]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * sc)}" fill="#fff" opacity="${op}"/>`).join('')}</g>\n` +
  `    <polyline points="${poly(bodyPts)}" fill="none" stroke="url(#tb)" stroke-width="${f(W)}" stroke-linejoin="round"/>\n` +
  `    <g fill="none" stroke-linecap="butt" stroke-linejoin="round">${bristles}</g>\n` +
  `    <g font-size="${f(fs3)}" font-weight="900" text-anchor="middle" fill="#000" stroke="#000" stroke-width="${f(0.18 * sc)}" stroke-linejoin="round">${letters}</g>\n` +
  `  </g></g>\n  <!-- /time-lens -->\n`;
const lens = html.match(/ *<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#000" clip-path="url\(#L\)"\/>\n?/);
const end = lens.index + lens[0].length;
fs.writeFileSync(PAGE, html.slice(0, end) + (lens[0].endsWith('\n') ? '' : '\n') + block + html.slice(end));
console.log(PAGE.split('/').pop(), 'time lens written:', stars.length, 'stars, r', r);
