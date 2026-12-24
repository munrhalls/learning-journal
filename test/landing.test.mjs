import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SIZES } from "../app/templates/sizes.mjs";
import {
  LandingDesignError,
  clipTitle,
  fallbackChain,
  mockFile,
  renderLandingArt,
  svgText,
  textWidth,
} from "../app/templates/landing-art.mjs";
import { renderLandingShell } from "../app/templates/landing.mjs";
import { landingView } from "../app/builder/views.mjs";
import { sectionHref, postHref } from "../app/store/urls.mjs";

const CATS = ["Learning to learn", "Returns on time investment", "Systems &amp; Processes", "AI"];

// A small stand-in mock with every slot the builder reads (same shapes as public/<prefix>index.html).
function mockHtml() {
  const cats = CATS.map((c, i) => `<text x="36" y="${54 + 22 * i}">${c}</text>`).join("");
  const chevrons = CATS.map((c, i) => `<use href="#fw" x="14" y="${42 + 22 * i}"/>`).join("");
  return `<!doctype html><html><head><style>html,body{margin:0;background:#fff}svg{display:block;width:200px;height:300px;font-family:sans-serif}</style></head><body>
<svg viewBox="0 0 200 300" width="200" height="300"><defs>
<clipPath id="K"><path d="M0,290 C20,200 100,100 200,0 L0,0 Z"/></clipPath>
<clipPath id="J"><path d="M10,250 L60,300 L0,300 Z"/></clipPath>
<clipPath id="Q"><path d="M100,100 L200,120 L200,160 Z"/></clipPath></defs>
<rect width="200" height="300" fill="#fff"/>
<path d="M0,290 C20,200 100,100 200,0" fill="none" stroke="#f5e6c8" stroke-width="6" stroke-linecap="round"/>
<g clip-path="url(#K)" fill="#fff"><path d="M180,90 C150,60 120,40 100,30" fill="none" stroke="#fff" stroke-width="16"/></g>
<g clip-path="url(#W)" fill="#000"><path d="M20,200 C40,220 60,230 80,240" fill="none" stroke="#000" stroke-width="16"/></g>
<g fill="#ffb000" font-size="14"><text x="12" y="28" font-size="16" font-weight="bold">Consolidations</text>${cats}</g>
${chevrons}<use href="#up" x="150" y="270" color="#000"/>
<circle cx="80" cy="150" r="20" fill="#ffb000"/>
<circle cx="100" cy="150" r="20" fill="#fff"/>
<g font-size="12" text-anchor="middle"><text x="70" y="154">I</text><text x="110" y="154">AI</text></g>
<g fill="#666" font-size="10"><text x="100" y="200">Lorem ipsum</text><text x="100" y="240">Dolor sit</text><text x="100" y="280">Amet elit</text></g>
<g fill="#000" font-size="13"><text x="100" y="214">Lorem ipsum dolor</text><text x="100" y="254">Sit amet consectetur</text><text x="100" y="294">Sed do eiusmod</text><text x="102" y="270" font-size="16">Learning journal</text></g>
</svg></body></html>`;
}

const scratchDirs = [];
after(() => {
  for (const dir of scratchDirs) fs.rmSync(dir, { recursive: true, force: true });
});

function designDir(transform = (html) => html, only = SIZES) {
  const dir = fs.mkdtempSync(path.join("/dev/shm", "lj-landing-test-"));
  scratchDirs.push(dir);
  for (const size of only) fs.writeFileSync(path.join(dir, mockFile(size)), transform(mockHtml()));
  return dir;
}

const view = {
  categories: [
    { name: "Data & <b>", href: "/c/7" },
    { name: "Systems", href: "/c/8" },
  ],
  journal: [
    { title: 'Say "hi" <script>', date: "2026-12-07", href: "/p/hi" },
    { title: "Second", date: "2026-12-03", href: "/p/second" },
  ],
};
const mobile = SIZES[0];

test("svgText escapes markup and drops characters XML forbids", () => {
  assert.equal(svgText(`a&b<c>"d'\u0000\u0007e`), "a&amp;b&lt;c&gt;&quot;d&#39;e");
});

test("clipTitle keeps a short title and cuts a long one with an ellipsis inside the room", () => {
  assert.equal(clipTitle("Short", 116, 13, 280), "Short");
  const cut = clipTitle("An extremely long journal title that cannot fit", 116, 13, 280);
  assert.ok(cut.endsWith("…"));
  assert.ok(textWidth(cut, 13) <= 280 - 116 - 8);
});

test("fallbackChain: smaller sizes of the same orientation, then mobile portrait", () => {
  const ids = (id) => fallbackChain(SIZES.find((s) => s.id === id)).map((s) => s.id);
  assert.deepEqual(ids("mobile-portrait"), ["mobile-portrait"]);
  assert.deepEqual(ids("desktop-portrait"), ["desktop-portrait", "tablet-portrait", "mobile-portrait"]);
  assert.deepEqual(ids("large-desktop"), ["large-desktop", "desktop-landscape", "tablet-landscape", "mobile-landscape", "mobile-portrait"]);
  assert.deepEqual(ids("mobile-landscape"), ["mobile-landscape", "mobile-portrait"]);
});

test("the design dir is read at build time; a missing size falls back and says so", () => {
  const dir = designDir((h) => h, [SIZES[0], SIZES[3]]);
  const tablet = SIZES.find((s) => s.id === "tablet-portrait");
  const art = renderLandingArt(tablet, view, { designDir: dir });
  assert.equal(art.fallbackFrom, "mobile-portrait");
  assert.match(art.svg, /data-fallback="mobile-portrait"/);
});

test("with no mock at all the build fails naming the file", () => {
  const dir = designDir((h) => h, []);
  assert.throws(() => renderLandingArt(mobile, view, { designDir: dir }), (e) => e instanceof LandingDesignError && e.message.includes("landing-fit.html"));
});

test("slots take real data, escaped; missing categories and rows leave no demo text", () => {
  const dir = designDir((h) => h, [SIZES[3]]);
  const { svg } = renderLandingArt(SIZES[3], view, { designDir: dir });
  assert.match(svg, /<text x="36" y="54">Data &amp; &lt;b&gt;<\/text>/);
  assert.match(svg, /<text x="36" y="76">Systems<\/text>/);
  for (const demo of CATS.slice(2, 3)) assert.equal(svg.includes(`>${demo}<`), false, demo);
  assert.equal((svg.match(/<use href="#fw"/g) ?? []).length, 2); // chevrons only for the two filled rows
  assert.equal(svg.includes("Say \"hi\""), false);
  assert.match(svg, /Say &quot;hi&quot; &lt;script&gt;/);
  assert.match(svg, />Dec 7, 2026</);
  assert.equal(svg.includes("Amet elit"), false);
  assert.equal(svg.includes("Sed do eiusmod"), false);
  assert.equal(svg.includes("<script"), false);
  // the orb text stays the design's own, and the Learning journal heading stays
  assert.match(svg, />AI<\/text>/);
  assert.match(svg, />Learning journal</);
});

test("links go to the right URLs; empty slots get none", () => {
  const dir = designDir((h) => h, [SIZES[3]]);
  const { svg } = renderLandingArt(SIZES[3], view, { designDir: dir });
  const hrefs = [...svg.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(hrefs, ["/ai", "/c/7", "/c/8", "/consolidations", "/decisions", "/i", "/journal", "/journey", "/lessons", "/p/hi", "/p/second", "/time"]);
  assert.match(svg, /aria-label="Data &amp; &lt;b&gt;"/);
});

test("a missing placeholder fails the build, naming the file and the placeholder", () => {
  const dir = designDir((h) => h.replace("Returns on time investment", "something else"), [SIZES[3]]);
  assert.throws(
    () => renderLandingArt(SIZES[3], view, { designDir: dir }),
    (e) => e instanceof LandingDesignError && e.message.includes("land-index.html") && e.message.includes('"Returns on time investment"'),
  );
});

test("a missing structural piece fails the build too (never a half-built page)", () => {
  for (const [label, strip] of [
    ["circles", (h) => h.replace(/<circle[^>]*\/>/g, "")],
    ["clip J", (h) => h.replace(/<clipPath id="J">.*?<\/clipPath>/, "")],
    ["category chevrons", (h) => h.replace('<use href="#fw" x="14" y="42"/>', "")],
    ["chevron", (h) => h.replace(/<use href="#up"[^>]*\/>/, "")],
    ["black clip K", (h) => h.replace(/<clipPath id="K">.*?<\/clipPath>/, "")],
  ]) {
    const dir = designDir(strip, [SIZES[3]]);
    assert.throws(() => renderLandingArt(SIZES[3], view, { designDir: dir }), LandingDesignError, label);
  }
});

test("the shell lists every size with its media query and a plain-link fallback", () => {
  const html = renderLandingShell({
    sizes: SIZES.map(({ id, media }) => ({ id, media, js: id === "mobile-portrait" })),
    nav: [{ href: "/consolidations", label: "Consolidations" }, { href: "/c/1", label: "A <b>" }],
    posts: [{ slug: "x", title: "T & U" }],
  });
  for (const { id, media } of SIZES) assert.ok(html.includes(JSON.stringify(media).slice(1, -1)), id);
  assert.match(html, /<nav id="fb" hidden>/);
  assert.match(html, /<a href="\/c\/1">A &lt;b&gt;<\/a>/);
  assert.match(html, /<a href="\/p\/x">T &amp; U<\/a>/);
  assert.ok(html.length < 5000);
});

test("landingView: first 4 categories by order, newest 12 live journal posts, no drafts or orphans", () => {
  const sections = [
    { id: 1, name: "Learning journal", kind: "page", ord: 1, key: "journal" },
    ...Array.from({ length: 10 }, (_, i) => ({ id: 10 + i, name: `C${i}`, kind: "category", ord: 10 - i })),
  ];
  const post = (id, over) => ({ id, slug: `p${id}`, title: `P${id}`, date: "2026-12-01", sectionId: 1, status: "live", body: "", ...over });
  const posts = [
    ...Array.from({ length: 14 }, (_, i) => post(i + 1, { date: `2026-11-${String(i + 1).padStart(2, "0")}` })),
    post(50, { status: "draft", date: "2026-12-30" }),
    post(51, { sectionId: 999, date: "2026-12-31" }),
    post(52, { sectionId: 10, date: "2026-12-29" }),
  ];
  const v = landingView({ sections, posts }, { section: sectionHref, post: postHref });
  assert.equal(v.categories.length, 4);
  assert.deepEqual(v.categories.slice(0, 2).map((c) => c.name), ["C9", "C8"]);
  assert.equal(v.categories[0].href, "/c/19");
  assert.equal(v.journal.length, 12);
  assert.deepEqual(v.journal.slice(0, 2).map((p) => p.href), ["/p/p14", "/p/p13"]);
});

test("the real designs in public/ render four live labels and empty journal for all 7 sizes", async () => {
  const { renderLanding } = await import("../app/templates/landing.mjs");
  const categories = [
    { name: "Alpha & Beta", href: "/c/a" },
    { name: "Gamma", href: "/c/g" },
    { name: "Delta", href: "/c/d" },
    { name: "Epsilon", href: "/c/e" },
  ];
  const files = renderLanding({ view: { categories, journal: [] } });
  for (const { id } of SIZES) {
    const svg = files.get(`l/${id}.svg`);
    assert.ok(svg.startsWith("<svg"), id);
    assert.doesNotMatch(svg, /data-fallback=/, id);
    for (const category of categories) {
      const label = svgText(category.name);
      assert.ok(svg.includes(`>${label}</text>`), id);
      assert.ok(svg.includes(`href="${svgText(category.href)}" aria-label="${label}"`), id);
    }
    assert.equal((svg.match(/<use href="#fw"/g) ?? []).length, 4, id);
    assert.equal((svg.match(/>AI<\/text>/g) ?? []).length, 1, id);
    for (const demo of CATS.slice(0, -1)) assert.ok(!svg.includes(`>${demo}</text>`), id);
    assert.doesNotMatch(svg, /Lorem ipsum|Dolor sit|Amet elit|Sit amet consectetur|Sed do eiusmod/i, id);
  }
  const js = files.get("l/mobile-portrait.js");
  assert.match(js, /var D = \[\];/);
  assert.match(js, /window\.__ljFit = fit/);
  assert.equal(js.includes("journal title"), false);
});
