// Landing art: one SVG per device size, read from the design mocks at build time.
//
// The mocks in public/ are the style source. This module never copies a design value by hand:
// it reads public/<prefix>index.html (mobile portrait: public/landing-fit.html, the fit variant),
// swaps the mock's demo texts for real data, and adds transparent link areas.
// A missing mock slot or placeholder throws LandingDesignError naming the file and the placeholder,
// so a half-substituted page can never ship.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml } from "./escape.mjs";
import { longDate } from "./format.mjs";
import { SIZES } from "./sizes.mjs";

export class LandingDesignError extends Error {
  constructor(file, message) {
    super(`landing design ${file}: ${message}`);
    this.name = "LandingDesignError";
  }
}

// Repo root of the running code, so a Publish from the main checkout reads the designers' files.
export const DEFAULT_DESIGN_DIR = fileURLToPath(new URL("../../public/", import.meta.url));

export const CATEGORY_SLOTS = 4;
export const JOURNAL_ROWS = 3;
const CATEGORY_PLACEHOLDERS = [
  "Learning to learn",
  "Returns on time investment",
  "Systems &amp; Processes",
  "AI",
];
const DATE_PLACEHOLDERS = ["Lorem ipsum", "Dolor sit", "Amet elit"];
const TITLE_PLACEHOLDERS = ["Lorem ipsum dolor", "Sit amet consectetur", "Sed do eiusmod"];

// Advance widths (em) of Arial/Helvetica for ASCII 32..126: sizes hit areas and clips long titles
// until the self-hosted font lands (then the measurement moves to that font).
const ASCII_WIDTHS = [
  0.278, 0.278, 0.355, 0.556, 0.556, 0.889, 0.667, 0.191, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278,
  0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.584, 0.584, 0.584, 0.556,
  1.015, 0.667, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.5, 0.667, 0.556, 0.833, 0.722, 0.778,
  0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.278, 0.278, 0.278, 0.469, 0.556,
  0.333, 0.556, 0.556, 0.5, 0.556, 0.556, 0.278, 0.556, 0.556, 0.222, 0.222, 0.5, 0.222, 0.833, 0.556, 0.556,
  0.556, 0.556, 0.333, 0.5, 0.278, 0.556, 0.5, 0.722, 0.5, 0.5, 0.5, 0.334, 0.26, 0.334, 0.584,
];

function charWidth(ch) {
  const code = ch.codePointAt(0);
  if (code >= 32 && code <= 126) return ASCII_WIDTHS[code - 32];
  return code >= 0x2e80 ? 1 : 0.6;
}

export function textWidth(text, fontSize) {
  let em = 0;
  for (const ch of String(text)) em += charWidth(ch);
  return em * fontSize;
}

// ---------- small pure helpers (exported for tests) ----------

// User text into SVG/XML text: escaped, with characters XML 1.0 forbids removed.
export function svgText(s) {
  return escapeHtml(String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, ""));
}

// Cuts a title to what fits from x to the right edge, ending with an ellipsis when cut.
export function clipTitle(title, x, fontSize, width) {
  const chars = Array.from(String(title));
  const room = width - x - 8;
  if (textWidth(chars.join(""), fontSize) <= room) return chars.join("");
  const dots = textWidth("…", fontSize);
  let used = 0;
  let n = 0;
  for (const ch of chars) {
    const w = textWidth(ch, fontSize);
    if (used + w + dots > room) break;
    used += w;
    n += 1;
  }
  return chars.slice(0, Math.max(1, n)).join("").trimEnd() + "…";
}

// Mock for a size: mobile portrait is the fit variant; the others are public/<prefix>index.html.
export function mockFile(size) {
  return size.id === "mobile-portrait" ? "landing-fit.html" : `${size.prefix}index.html`;
}

// Sizes to try for `size`: itself, then each smaller size of the same orientation, then mobile portrait.
export function fallbackChain(size) {
  const orientation = size.media.includes("portrait") ? "portrait" : "landscape";
  const same = SIZES.filter((s) => s.media.includes(orientation));
  const index = same.findIndex((s) => s.id === size.id);
  const chain = [size, ...same.slice(0, index).reverse()];
  if (!chain.some((s) => s.id === "mobile-portrait")) chain.push(SIZES[0]);
  return chain;
}

function nums(d) {
  return (d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
}

function pairs(d) {
  const n = nums(d);
  const out = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i + 1]]);
  return out;
}

const r2 = (v) => Math.round(v * 100) / 100;

// ---------- reading the mock ----------

function readMock(size, designDir) {
  for (const candidate of fallbackChain(size)) {
    const file = mockFile(candidate);
    const full = path.join(designDir, file);
    if (fs.existsSync(full)) {
      return { size: candidate, file, html: fs.readFileSync(full, "utf8"), fallbackFrom: candidate.id === size.id ? null : candidate.id };
    }
  }
  throw new LandingDesignError(mockFile(size), `design file missing in ${designDir}`);
}

function splitMock(html, file) {
  const m = /<svg\b([^>]*)>([\s\S]*)<\/svg>/.exec(html);
  if (!m) throw new LandingDesignError(file, "no <svg> found");
  const viewBox = /viewBox="([^"]+)"/.exec(m[1]);
  if (!viewBox) throw new LandingDesignError(file, "the <svg> has no viewBox");
  const [, , w, h] = viewBox[1].trim().split(/\s+/).map(Number);
  if (!(w > 0) || !(h > 0)) throw new LandingDesignError(file, `bad viewBox "${viewBox[1]}"`);
  const id = /\sid="([^"]+)"/.exec(m[1]);
  const style = /<style>([\s\S]*?)<\/style>/.exec(html);
  const script = /<script>([\s\S]*?)<\/script>/.exec(html);
  return { viewBox: viewBox[1].trim(), w, h, id: id ? id[1] : null, inner: m[2], style: style ? style[1] : "", script: script ? script[1] : null };
}

// The mock's own CSS, minus its frame sizes (a fixed px width/height is a mock-only artefact).
function mockCss(style) {
  const out = [];
  for (const m of style.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const decls = m[2]
      .split(";")
      .map((d) => d.trim())
      .filter((d) => d && !/^(width|height)\s*:\s*[\d.]+px$/i.test(d));
    if (decls.length) out.push(`${m[1].trim().replace(/\s+/g, " ")}{${decls.join(";")}}`);
  }
  return out;
}

function fontSizeAt(inner, index, attrs) {
  const own = /\sfont-size="([\d.]+)"/.exec(attrs);
  if (own) return Number(own[1]);
  const before = inner.slice(0, index);
  let found = null;
  for (const g of before.matchAll(/<g\b[^>]*?\sfont-size="([\d.]+)"/g)) found = Number(g[1]);
  return found;
}

// Every <text> whose content is exactly `placeholder`, in document order.
function findText(inner, placeholder, file, expected = 1) {
  const re = new RegExp(`<text\\b([^>]*)>${placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</text>`, "g");
  const hits = [...inner.matchAll(re)].map((m) => {
    const x = /\sx="(-?[\d.]+)"/.exec(m[1]);
    const y = /\sy="(-?[\d.]+)"/.exec(m[1]);
    const fs = fontSizeAt(inner, m.index, m[1]);
    if (!x || !y || !fs) throw new LandingDesignError(file, `placeholder "${placeholder}" has no x, y or font-size`);
    return { index: m.index, length: m[0].length, attrs: m[1], x: Number(x[1]), y: Number(y[1]), fs };
  });
  if (hits.length !== expected) {
    throw new LandingDesignError(file, `placeholder "${placeholder}" expected ${expected} time(s), found ${hits.length}`);
  }
  return hits;
}

// The category name rows of a mock, top to bottom.
function findCategorySlots(inner, file) {
  const aiMatches = findText(inner, "AI", file, 2); // first = the last category row, second = the AI orb
  const cats = [];
  for (let i = 0; i < CATEGORY_SLOTS; i++) {
    cats.push(i === CATEGORY_SLOTS - 1 ? aiMatches[0] : findText(inner, CATEGORY_PLACEHOLDERS[i], file)[0]);
  }
  return cats;
}

function need(inner, re, file, what) {
  const m = re.exec(inner);
  if (!m) throw new LandingDesignError(file, `${what} not found`);
  return m;
}

// ---------- hit areas ----------

function link({ href, label, cls, shape }) {
  return `<a href="${svgText(href)}" aria-label="${svgText(label)}" class="${cls}">${shape}</a>`;
}

function rect(x0, y0, x1, y1) {
  return `<rect x="${r2(x0)}" y="${r2(y0)}" width="${r2(x1 - x0)}" height="${r2(y1 - y0)}" rx="4"/>`;
}

// An arrow: its own shaft, drawn as a wide transparent stroke. Round caps reach over the head.
function arrowShape(d, strokeWidth) {
  const width = r2(Math.max(44, strokeWidth * 2.4));
  return `<path d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round"/>`;
}

// ---------- category name fit ----------

// The mocks draw the boundary bottom to top with one cubic C followed by
// smooth S segments. Find x at the row's descenders, where space is tightest.
function seamX(seam, y) {
  const [start, first, ...rest] = pairs(seam);
  let a = start;
  let b = first;
  for (let i = 0; i < rest.length; i += 2) {
    const c = rest[i];
    const d = rest[i + 1];
    if (y >= d[1]) {
      const point = (axis, t) => {
        const u = 1 - t;
        return u ** 3 * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t ** 3 * d[axis];
      };
      let low = 0, high = 1;
      for (let j = 0; j < 16; j++) {
        const mid = (low + high) / 2;
        if (point(1, mid) > y) low = mid;
        else high = mid;
      }
      return point(0, low);
    }
    a = d;
    b = [2 * d[0] - c[0], 2 * d[1] - c[1]];
  }
  return a[0];
}

// A category name must fit its row at every size: from the row's x to the frame edge minus the
// same 8 unit margin the journal titles use. The limit is the narrowest of the 7 sizes, in em, read
// from the mocks once per design dir.
const limitCache = new Map();

export function categoryNameLimit({ designDir = DEFAULT_DESIGN_DIR } = {}) {
  if (!limitCache.has(designDir)) {
    const sizes = SIZES.map((size) => {
      const { file, html } = readMock(size, designDir);
      const mock = splitMock(html, file);
      const slots = findCategorySlots(mock.inner, file);
      const fontSize = Math.min(...slots.map((slot) => slot.fs));
      const room = Math.min(...slots.map((slot) => mock.w - slot.x - 8));
      return { id: size.id, fontSize, room };
    });
    const em = Math.min(...sizes.map((s) => s.room / s.fontSize));
    const chars = Math.floor(em / textWidth("n", 1));
    limitCache.set(designDir, { sizes, em, chars });
  }
  return limitCache.get(designDir);
}

// null when the name fits every size, else a message for the owner.
export function categoryNameProblem(name, options) {
  const limit = categoryNameLimit(options);
  if (textWidth(String(name), 1) <= limit.em) return null;
  return `Name is too long for the landing (max about ${limit.chars} characters of this width).`;
}

// ---------- build ----------

// view = { categories: [{ name, href }] (at most 4), journal: [{ title, date, href }] (newest first) }
// Returns { svg, script, fallbackFrom, size } where `size` is the SIZES entry whose mock was used.
export function renderLandingArt(size, view, { designDir = DEFAULT_DESIGN_DIR } = {}) {
  const src = readMock(size, designDir);
  const { file } = src;
  const mock = splitMock(src.html, file);
  const { w: W, h: H } = mock;
  const fit = mock.script !== null;
  let inner = mock.inner;

  // 1. Locate every slot in the untouched mock, then replace from the end so indices stay valid.
  const heading = findText(inner, "Consolidations", file)[0];
  const cats = findCategorySlots(inner, file);
  const black = need(inner, /<clipPath id="K"><path d="([^"]+)"\/><\/clipPath>/, file, "the black field clip (K)");
  const seam = black[1].split(/\s*L/)[0];
  const dates = DATE_PLACEHOLDERS.map((p) => findText(inner, p, file)[0]);
  const titles = TITLE_PLACEHOLDERS.map((p) => findText(inner, p, file)[0]);
  const lj = findText(inner, "Learning journal", file)[0];
  // One chevron per category row, in row order; an empty slot shows no chevron either.
  const chevrons = [
    ...inner.matchAll(
      /<use href="#fw" x="-?[\d.]+" y="(-?[\d.]+)"\s*\/>|<g transform="translate\(-?[\d.]+,(-?[\d.]+)\) scale\([\d.]+\)"><use href="#fw"\s*\/><\/g>/g,
    ),
  ]
    .map((m) => ({ index: m.index, length: m[0].length, y: Number(m[1] ?? m[2]) }))
    .sort((a, b) => a.y - b.y);
  if (chevrons.length !== CATEGORY_SLOTS) {
    throw new LandingDesignError(file, `category chevrons (use #fw) expected ${CATEGORY_SLOTS}, found ${chevrons.length}`);
  }

  const edits = [];
  const categories = view.categories.slice(0, CATEGORY_SLOTS);
  const rowsByY = [...cats].sort((a, b) => a.y - b.y);
  cats.forEach((slot, i) => {
    const cat = categories[i];
    // A reorder can put a long name in a narrower row. Keep its full text.
    const room = Math.min(W, seamX(seam, slot.y + 0.3 * slot.fs)) - slot.x - 8;
    const length = cat && textWidth(cat.name, slot.fs) > room
      ? ` textLength="${r2(room)}" lengthAdjust="spacingAndGlyphs"` : "";
    edits.push({ ...slot, text: cat ? `<text${slot.attrs}${length}>${svgText(cat.name)}</text>` : "" });
    if (!cat) edits.push({ ...chevrons[rowsByY.indexOf(slot)], text: "" });
  });
  const journal = view.journal;
  dates.forEach((slot, i) => {
    const post = journal[i];
    edits.push({ ...slot, text: post ? `<text${slot.attrs}>${svgText(longDate(post.date))}</text>` : "" });
  });
  titles.forEach((slot, i) => {
    const post = journal[i];
    const text = post ? clipTitle(post.title, slot.x, slot.fs, W) : "";
    edits.push({ ...slot, text: post ? `<text${slot.attrs}>${svgText(text)}</text>` : "" });
  });
  edits.sort((a, b) => b.index - a.index);
  for (const e of edits) inner = inner.slice(0, e.index) + e.text + inner.slice(e.index + e.length);

  // 2. Geometry for the hit areas, all read from the mock.
  const rowPitch = Math.min(...cats.slice(1).map((c, i) => c.y - cats[i].y));
  const datePitch = dates[1].y - dates[0].y;
  const hits = [];
  const hitsBottom = [];
  const hitsRows = []; // category rows sit on top of the arrows: reading starts at the titles

  // I / time lens / AI
  const orb = need(
    mock.inner,
    /<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)" fill="#(?:f5e6c8|ffb000)"\s*\/>\s*<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)" fill="#fff"\s*\/>/,
    file,
    "I and AI circles",
  );
  const [c1x, cy, r, c2x] = [orb[1], orb[2], orb[3], orb[4]].map(Number);
  // The outer two targets reach out to 44 wide (the lens stays the overlap; tap-to-enlarge is a later slice).
  const reach = Math.max(44, 2 * r);
  const oy0 = cy - Math.max(r + 4, 22);
  const oy1 = cy + Math.max(r + 4, 22);
  hits.push(link({ href: "/i", label: "About me", cls: "hk", shape: rect(c2x - r - reach, oy0, c2x - r, oy1) }));
  hits.push(link({ href: "/time", label: "Time", cls: "hk", shape: rect(c2x - r, oy0, c1x + r, oy1) }));
  hits.push(link({ href: "/ai", label: "About AI", cls: "hw", shape: rect(c1x + r, oy0, c1x + r + reach, oy1) }));

  // Category rows: the whole row is one target.
  categories.forEach((cat, i) => {
    const slot = cats[i];
    const x0 = Math.max(0, heading.x - 0.4 * slot.fs);
    const x1 = Math.min(W - 4, Math.max(x0 + 44, Math.min(seamX(seam, slot.y), slot.x + textWidth(cat.name, slot.fs) + 0.8 * slot.fs)));
    const top = slot.y - 0.68 * rowPitch;
    hitsRows.push(link({ href: cat.href, label: cat.name, cls: "hk", shape: rect(x0, top, x1, top + rowPitch) }));
  });

  // Journal rows (the first three from the mock, further rows only where the fit page draws them).
  const rowShape = (i) => {
    const center = (dates[0].y + titles[0].y) / 2 + datePitch * i;
    return rect(titles[0].x - 0.6 * titles[0].fs, center - datePitch / 2, W - 8, center + datePitch / 2);
  };
  const rowLabel = (post) => `${post.title}, ${longDate(post.date)}`;
  for (let i = 0; i < JOURNAL_ROWS; i++) {
    if (journal[i]) hits.push(link({ href: journal[i].href, label: rowLabel(journal[i]), cls: "hw", shape: rowShape(i) }));
  }
  let extraMax = 0;
  let script = null;
  if (fit) {
    const dArr = need(mock.script, /var D = \[([^\]]*)\];/, file, "fit script placeholder `var D`");
    extraMax = (dArr[1].match(/'[^']*'/g) ?? []).length;
    const extras = journal.slice(JOURNAL_ROWS, JOURNAL_ROWS + extraMax);
    extras.forEach((post, k) => {
      const shape = rowShape(JOURNAL_ROWS + k);
      hits.push(
        `<a href="${svgText(post.href)}" aria-label="${svgText(rowLabel(post))}" class="hw" data-x="${k}" style="display:none">${shape}</a>`,
      );
    });
    script = patchFitScript(mock.script, file, extras, titles[0]);
  }

  // Learning journal row: from the last journal row down to the bottom edge, with its chevron.
  const chevron = need(
    mock.inner,
    /<use href="#up" x="(-?[\d.]+)" y="(-?[\d.]+)"|translate\((-?[\d.]+),(-?[\d.]+)\) scale\(([\d.]+)\)"><use href="#up"/,
    file,
    "the Learning journal chevron (use #up)",
  );
  const chevX = Number(chevron[1] ?? chevron[3]);
  const chevScale = chevron[5] ? Number(chevron[5]) : 1;
  const lastBottom = (dates[0].y + titles[0].y) / 2 + datePitch * (JOURNAL_ROWS - 1) + datePitch / 2;
  hitsBottom.push(
    link({ href: "/journal", label: "Learning journal", cls: "hw", shape: rect(lj.x - 0.5 * lj.fs, lastBottom, chevX + 16 * chevScale + 0.5 * lj.fs, H) }),
  );

  // Arrows: rotated rects along each shaft.
  const consolidate = need(
    mock.inner,
    /<g clip-path="url\(#K\)" fill="#fff"><path d="(M[^"]+)" fill="none" stroke="#fff" stroke-width="([\d.]+)"\/>/,
    file,
    "the consolidate arrow shaft",
  );
  const decide = need(
    mock.inner,
    /<g clip-path="url\(#W\)" fill="#000"><path d="(M[^"]+)" fill="none" stroke="#000" stroke-width="([\d.]+)"\/>/,
    file,
    "the decide arrow shaft",
  );
  hits.push(link({ href: "/consolidations", label: "Consolidations", cls: "hk", shape: arrowShape(consolidate[1], Number(consolidate[2])) }));
  hitsBottom.push(link({ href: "/decisions", label: "Decisions", cls: "hk", shape: arrowShape(decide[1], Number(decide[2])) }));

  // Corners: the wedge outlines themselves, thickened by a transparent stroke.
  const journey = need(mock.inner, /<clipPath id="J"><path d="([^"]+)"\/><\/clipPath>/, file, "the Journey corner clip (J)");
  const lessons = need(mock.inner, /<clipPath id="Q"><path d="([^"]+)"\/><\/clipPath>/, file, "the Lessons corner clip (Q)");
  hitsBottom.push(link({ href: "/journey", label: "Journey", cls: "hk", shape: `<path d="${journey[1]}" stroke-width="10" stroke-linejoin="round"/>` }));
  hits.push(link({ href: "/lessons", label: "Lessons", cls: "hk", shape: `<path d="${lessons[1]}" stroke-width="10" stroke-linejoin="round"/>` }));

  // 3. Page background past the frame (non-fit sizes): the seam continues straight on its end tangents.
  const extender = fit ? "" : seamExtender(seam);

  // 4. Assemble. The mock's own CSS (minus frame sizes) goes under the size's media query.
  const css = mockCss(mock.style);
  if (!fit) css.push("svg{position:fixed;left:0;top:0;width:100%;height:100%}");
  css.push(
    "a{cursor:pointer;outline:none}",
    "a rect,a path{fill:#000;fill-opacity:0;stroke:#000;stroke-opacity:0;pointer-events:all}",
    "a path[fill=none]{fill:none}",
    "a:focus-visible rect{fill:#ffb000;fill-opacity:.15;stroke:#ffb000;stroke-opacity:1;stroke-width:1.5;stroke-dasharray:4 3;vector-effect:non-scaling-stroke}",
    "a:focus-visible path{stroke:#ffb000;stroke-opacity:.35}",
    "a.hk:active rect{fill:#ffb000;fill-opacity:.2;stroke:#f5e6c8;stroke-opacity:1;stroke-width:1;stroke-dasharray:3 2}",
    "a.hk:active path{stroke:#ffb000;stroke-opacity:.25}",
    "a.hw:active rect{fill:#f5e6c8;fill-opacity:.5}",
  );
  const styleEl = `<style>@media ${size.media}{${css.join("")}}</style>`;
  const idAttr = mock.id ? ` id="${mock.id}"` : "";
  const fallbackAttr = src.fallbackFrom ? ` data-fallback="${src.fallbackFrom}"` : "";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg"${idAttr} viewBox="${mock.viewBox}"${fallbackAttr}>` +
    styleEl +
    extender +
    inner +
    `<g id="hits">${hits.join("")}</g><g class="b" id="hits-b">${hitsBottom.join("")}</g><g id="hits-rows">${hitsRows.join("")}</g></svg>`;

  return { svg, script, fallbackFrom: src.fallbackFrom, size: src.size };
}

// The fit page's own script, with its demo journal rows swapped for real ones and its resize
// listener handed to the shell (so a size switch never stacks listeners).
function patchFitScript(script, file, extras, titleSlot) {
  const dates = extras.map((p) => longDate(p.date));
  const titles = extras.map((p) => clipTitle(p.title, titleSlot.x, titleSlot.fs, 280));
  const steps = [
    [/var D = \[[^\]]*\];/, () => `var D = ${JSON.stringify(dates)};`, "var D"],
    [/var T = \[[^\]]*\];/, () => `var T = ${JSON.stringify(titles)};`, "var T"],
    [/T\[i\] \+ ' journal title'/, () => "T[i]", "T[i] + ' journal title'"],
    [/addEventListener\('resize', fit\);\s*fit\(\);/, () => "window.__ljFit = fit; fit();", "addEventListener('resize', fit); fit();"],
  ];
  let out = script;
  for (const [re, make, label] of steps) {
    if (!re.test(out)) throw new LandingDesignError(file, `fit script placeholder not found: ${label}`);
    out = out.replace(re, make);
  }
  return out.trim() + "\n";
}

// Black field beyond the frame: everything is white except the side of the seam that holds the
// origin, which is black. The seam is continued straight along its end tangents.
function seamExtender(d) {
  const p = pairs(d);
  if (p.length < 3) throw new Error("seam path too short");
  const start = p[0];
  const end = p[p.length - 1];
  const dir = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  };
  const back = dir(p[1], start);
  const fwd = dir(p[p.length - 2], end);
  const EXT = 6000;
  const sx = start[0] + back[0] * EXT;
  const sy = start[1] + back[1] * EXT;
  const ex = end[0] + fwd[0] * EXT;
  const ey = end[1] + fwd[1] * EXT;
  const BIG = 12000;
  const poly = [[sx, sy], start, end, [ex, ey], [-BIG, -BIG], [-BIG, BIG]];
  return (
    `<rect x="-${BIG}" y="-${BIG}" width="${2 * BIG}" height="${2 * BIG}" fill="#fff"/>` +
    `<polygon points="${poly.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ")}" fill="#000"/>`
  );
}
