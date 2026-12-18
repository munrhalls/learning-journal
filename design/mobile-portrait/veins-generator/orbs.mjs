// Soft halo around the I and AI circles of the landing: many fine lines, each an exact circular arc concentric with its circle, leaving its
// side like ripples (the effect runs across the way the divider veins run). Closest to the circle they are thickest and
// brightest; each farther one is thinner, fainter and slightly less tall (always centred on the circle's horizontal axis), and every line fades out toward its ends. The halo stays close: it reaches about 14 px past the circle. About 50% of the
// strength of the divider-line veins: gentle, but clearly visible.
// I (amber, on black) ripples to the left; AI (cream of its own lens, on white) ripples to the right.
// Idempotent: rewrites the block between the <!-- orb-veins --> markers, placed just before the circles so they cover the roots.
// Usage: node orbs.mjs [page=../../../public/index.html]
import fs from 'fs';
const PAGE = process.argv[2] ? new URL(process.argv[2], 'file://' + process.cwd() + '/').pathname : new URL('../../../public/index.html', import.meta.url).pathname;
let html = fs.readFileSync(PAGE, 'utf8').replace(/\n?  <!-- orb-veins -->[\s\S]*?<!-- \/orb-veins -->\n?/, '\n');
// The circles are read from the page: the I circle (amber) and the AI circle (white) that follows it. Everything scales
// with the circle's radius (20 on the mobile portrait landing, the source of truth; 20 to 68 on the other sizes).
const im = html.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#ffb000"\/>\s*<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#fff"\/>/);
if (!im) throw new Error('I and AI circles not found');
const r = +im[3], sc = r / 20;
const ORBS = [{ cx: +im[1], cy: +im[2], dir: -1, col: '#ffb000', peak: 0.42 },     // I
              { cx: +im[4], cy: +im[5], dir: 1, col: '#f5e6c8', peak: 1 }];      // AI: cream reads on white
let defs = '', body = '', gid = 0;
for (const { cx, cy, dir, col, peak } of ORBS) {
  const N = 7;
  for (let q = 0; q < N; q++) {
    const f = q / (N - 1), d = (2.5 + q * 2) * sc;                                           // distance beyond the circle: 7 lines, 2 px apart, to 14.5 px
    const half = (56 - 16 * f) * Math.PI / 180;                                     // slightly less tall farther out, always centred on the axis
    const rr = r + d, w = (0.85 - 0.4 * f) * sc, o = Math.min(1, 1.15 * (peak * Math.pow(1 - f, 1.1) + 0.03));
    const x1 = cx + dir * rr * Math.cos(half), y1 = cy - rr * Math.sin(half), y2 = cy + rr * Math.sin(half);
    const id = 'ov' + gid++;
    defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1.toFixed(2)}" x2="0" y2="${y2.toFixed(2)}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.3" stop-color="${col}" stop-opacity="${o.toFixed(3)}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${o.toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
    body += `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} A${rr.toFixed(2)},${rr.toFixed(2)} 0 0 ${dir < 0 ? 0 : 1} ${x1.toFixed(2)},${y2.toFixed(2)}" stroke="url(#${id})" stroke-width="${w.toFixed(2)}"/>`;
  }
}
const block = `  <!-- orb-veins -->\n  <defs>${defs}</defs>\n  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g>\n  <!-- /orb-veins -->\n`;
const ls = html.lastIndexOf('\n', im.index) + 1, at = html.slice(ls, im.index).trim() === '' ? ls : im.index;   // before the line's indent when the circle starts a line
fs.writeFileSync(PAGE, html.slice(0, at) + block + html.slice(at));
console.log(PAGE.split('/').pop(), 'orb halos written:', gid, 'arcs, circle r', r);
