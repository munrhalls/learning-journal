// The landing with its I / time / AI section tapped: the rest of the landing dims and the section enlarges about its own centre
// so each of its three options (I, the time lens, AI) is a target at least 44 px wide.
// Builds public/landing-orbs-open.html from the landing page (copy of the section drawn on top, dimmed landing underneath).
// Usage: node orbs-open.mjs [page=../../../public/index.html] [out=../../../public/landing-orbs-open.html] [scale=2.4]
import fs from 'fs';
const cwd = 'file://' + process.cwd() + '/';
const PAGE = process.argv[2] ? new URL(process.argv[2], cwd).pathname : new URL('../../../public/index.html', import.meta.url).pathname;
const OUT = process.argv[3] ? new URL(process.argv[3], cwd).pathname : new URL('../../../public/landing-orbs-open.html', import.meta.url).pathname;
const K = +(process.argv[4] || 2.4);
const html = fs.readFileSync(PAGE, 'utf8');
const im = html.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#ffb000"\/>\s*<circle cx="([\d.]+)" cy="[\d.]+" r="[\d.]+" fill="#fff"\/>/);
const cxI = +im[1], cy = +im[2], cxA = +im[4], mx = (cxI + cxA) / 2;
const a = html.indexOf('<!-- orb-veins -->'), lab = html.slice(a).search(/<g font-size="[\d.]+" font-weight="bold" text-anchor="middle" fill="#000">/), b = html.indexOf('</g>', a + lab) + 4;   // the I / AI label group closes the section
const section = html.slice(a, b).replace(/<defs>[\s\S]*?<\/defs>/, '');             // gradients are already defined by the original
const [vw, vh] = html.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1);
const overlay = `  <!-- tapped: the landing dims, the section enlarges ${K}x about its centre -->\n  <rect width="${vw}" height="${vh}" fill="#000" opacity="0.8"/>\n  <g transform="translate(${mx} ${cy}) scale(${K}) translate(${-mx} ${-cy})">\n${section}\n  </g>\n`;
const i = html.lastIndexOf('</svg>');
fs.writeFileSync(OUT, html.slice(0, i) + overlay + html.slice(i));
console.log('written', OUT.split('/').pop());
