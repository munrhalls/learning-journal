import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { journalMonths } from "../app/builder/views.mjs";
import { candidates, getDesignDir, setDesignDir } from "../app/builder/mocks.mjs";
import { build } from "../app/builder/build.mjs";
import { templates } from "../app/templates/templates.mjs";
import { SIZES } from "../app/templates/sizes.mjs";

const size = (id) => SIZES.find((s) => s.id === id);

test("journal grouping: months newest first, open month = month of the newest entry", () => {
  const rows = [
    { href: "/p/a", title: "A", date: "2026-12-18" },
    { href: "/p/b", title: "B", date: "2026-12-02" },
    { href: "/p/c", title: "C", date: "2026-11-30" },
    { href: "/p/d", title: "D", date: "2025-12-31" },
  ];
  const { months, openKey } = journalMonths(rows);
  assert.deepEqual(months.map((m) => [m.key, m.label, m.entries.length]), [
    ["2026-12", "December 2026", 2],
    ["2026-11", "November 2026", 1],
    ["2025-12", "December 2025", 1],
  ]);
  assert.deepEqual(months[0].entries.map((e) => e.title), ["A", "B"]);
  assert.equal(openKey, "2026-12");
  assert.equal(journalMonths(rows, "2026-11").openKey, "2026-11");
  assert.deepEqual(journalMonths([]), { months: [], openKey: null });
  assert.throws(() => journalMonths([{ href: "/", title: "x", date: "2026-13-01" }]), /Invalid date/);
});

test("a size without a mock falls back to the nearest smaller size of its orientation, then mobile-portrait", () => {
  assert.deepEqual(candidates(size("desktop-landscape")).map((s) => s.id), ["desktop-landscape", "tablet-landscape", "mobile-landscape", "mobile-portrait"]);
  assert.deepEqual(candidates(size("tablet-portrait")).map((s) => s.id), ["tablet-portrait", "mobile-portrait", "mobile-portrait"]);
  assert.deepEqual(candidates(size("large-desktop")).map((s) => s.id).slice(0, 3), ["large-desktop", "desktop-landscape", "tablet-landscape"]);
});

const sections = [
  { id: 1, name: "Learning journal", kind: "page", ord: 1, key: "journal" },
  { id: 3, name: "Cat <A>", kind: "category", ord: 2 },
];
const posts = [
  { id: 1, slug: "a1", title: "A1 <script>x</script>", date: "2026-12-01", sectionId: 3, status: "live", body: "hi" },
  { id: 2, slug: "j1", title: "J1", date: "2026-12-02", sectionId: 1, status: "live", body: "yo" },
];

test("the built pages take their CSS from the mocks at build time: a colour change in a copy of the mocks shows up", () => {
  const real = getDesignDir();
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "lj-mocks-"));
  try {
    for (const f of fs.readdirSync(real)) if (f.endsWith(".html")) fs.copyFileSync(path.join(real, f), path.join(copy, f));
    setDesignDir(copy);
    const before = build({ sections, posts }, templates).get("c/3.html");
    const file = path.join(copy, "topic-long.html");
    const css = fs.readFileSync(file, "utf8");
    assert.ok(css.includes("#ffb000"));
    fs.writeFileSync(file, css.replaceAll("#ffb000", "#12ab34"));
    const after = build({ sections, posts }, templates).get("c/3.html");
    assert.equal(before.includes("#12ab34"), false);
    assert.ok(after.includes("#12ab34"));
  } finally {
    setDesignDir(real);
    fs.rmSync(copy, { recursive: true, force: true });
  }
});

test("a missing mock fails the build and names the file", () => {
  const real = getDesignDir();
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "lj-mocks-"));
  try {
    setDesignDir(copy);
    assert.throws(() => build({ sections, posts }, templates), /design mock missing: public\/.*\.html/);
  } finally {
    setDesignDir(real);
    fs.rmSync(copy, { recursive: true, force: true });
  }
});

test("user text is escaped on category, journal and post pages; each page stays under 100 KB compressed", () => {
  const files = build({ sections, posts }, templates);
  for (const file of ["c/3.html", "p/a1.html", "journal.html", "p/j1.html", "consolidations.html"]) {
    const html = files.get(file);
    assert.equal(html.includes("<script>x"), false, file);
    assert.equal(html.includes("<Cat"), false, file);
    assert.ok(gzipSync(html).length < 100 * 1024, file);
  }
  assert.ok(files.get("c/3.html").includes("Cat &lt;A&gt;"));
  assert.ok(files.get("p/a1.html").includes("A1 &lt;script&gt;x&lt;/script&gt;"));
});

test("the journal page opens the month of the newest live entry", () => {
  const more = [...posts, { id: 3, slug: "j0", title: "J0", date: "2026-10-05", sectionId: 1, status: "live", body: "" }];
  const html = build({ sections, posts: more }, templates).get("journal.html");
  assert.ok(/lj-mo lj-open" data-m="2026-12"/.test(html));
  assert.equal(/lj-mo lj-open" data-m="2026-10"/.test(html), false);
});

test("Journey lists live posts newest first and updates links and details after edits and deletion", () => {
  const journey = { id: 8, name: "Journey", kind: "page", ord: 2, key: "journey" };
  const base = [
    { id: 1, slug: "older-step", title: "Older step", date: "2026-03-01", sectionId: 8, status: "live", body: "Older." },
    { id: 2, slug: "newer-step", title: "Newer step", date: "2026-04-01", sectionId: 8, status: "live", body: "**Rich** body." },
    { id: 3, slug: "private-step", title: "Private step", date: "2026-05-01", sectionId: 8, status: "draft", body: "Draft." },
    { id: 4, slug: "journal-step", title: "Journal step", date: "2026-06-01", sectionId: 1, status: "live", body: "Journal." },
  ];
  const source = (items) => ({ sections: [...sections, journey], posts: items });
  const files = build(source(base), templates);
  const list = files.get("journey.html");
  assert.ok(list.includes('href="/p/newer-step"'));
  assert.ok(list.indexOf("/p/newer-step") < list.indexOf("/p/older-step"));
  assert.equal(files.has("p/private-step.html"), false);
  assert.equal(files.get("journal.html").includes("/p/newer-step"), false);
  assert.equal(list.includes("private-step"), false);
  assert.equal(list.includes("/p/journal-step"), false);

  const edited = base.map((post) => post.slug === "newer-step"
    ? { ...post, title: "Edited <Step>", body: "A **strong** update." }
    : post);
  const changed = build(source(edited), templates);
  assert.ok(changed.get("journey.html").includes("Edited &lt;Step&gt;"));
  const detail = changed.get("p/newer-step.html");
  assert.ok(detail.includes("Edited &lt;Step&gt;"));
  assert.match(detail, /<strong>strong<\/strong>/);
  assert.ok(detail.includes('href="/journey"'));
  assert.ok(detail.includes('href="/p/older-step"'));

  const deleted = build(source(edited.filter((post) => post.slug !== "newer-step")), templates);
  assert.equal(deleted.has("p/newer-step.html"), false);
  assert.equal(deleted.get("journey.html").includes("/p/newer-step"), false);
});

test("moving a live post updates category, detail and consolidations while drafts stay hidden", () => {
  const sectionsForTest = [
    { id: 21, name: "Category One", kind: "category", ord: 1 },
    { id: 22, name: "Category Two", kind: "category", ord: 2 },
  ];
  const entries = [
    { id: 21, slug: "first-entry", title: "First", date: "2026-02-01", sectionId: 21, status: "live", body: "First body." },
    { id: 22, slug: "moving-entry", title: "Moving", date: "2026-03-01", sectionId: 21, status: "live", body: "Original body." },
    { id: 23, slug: "second-entry", title: "Second", date: "2026-01-01", sectionId: 22, status: "live", body: "Second body." },
    { id: 24, slug: "draft-entry", title: "Draft", date: "2026-04-01", sectionId: 22, status: "draft", body: "Private." },
  ];
  const output = (posts) => build({ sections: sectionsForTest, posts }, templates);
  const initial = output(entries);
  assert.equal(initial.has("p/draft-entry.html"), false);
  assert.equal(initial.get("c/22.html").includes("draft-entry"), false);
  assert.equal(initial.get("consolidations.html").includes("draft-entry"), false);
  const combined = initial.get("consolidations.html");
  assert.ok(combined.includes("/p/moving-entry"));
  assert.ok(combined.indexOf("/p/moving-entry") < combined.indexOf("/p/first-entry"));
  assert.ok(initial.get("c/21.html").includes('href="/p/moving-entry"'));
  assert.equal(initial.get("c/22.html").includes('href="/p/moving-entry"'), false);

  const moved = entries.map((post) => post.slug === "moving-entry"
    ? { ...post, sectionId: 22, title: "Edited move", body: "A **strong** revision." }
    : post);
  const updated = output(moved);
  assert.equal(updated.get("c/21.html").includes('href="/p/moving-entry"'), false);
  assert.ok(updated.get("c/22.html").includes('href="/p/moving-entry"'));
  const detail = updated.get("p/moving-entry.html");
  assert.ok(detail.includes('href="/c/22"'));
  assert.match(detail, /<strong>strong<\/strong>/);
  const merged = updated.get("consolidations.html");
  const at = merged.indexOf('href="/p/moving-entry"');
  assert.ok(at >= 0);
  const row = merged.slice(merged.lastIndexOf('class="m"', at), at);
  assert.ok(row.includes("Category Two · Mar 1"));
  assert.ok(row.includes("<b>2</b>"));
});

test("Long titles are truncated in rows (decisions, lessons, time, journal) and wrapped on I and AI pages", () => {
  const keys = ["journal", "decisions", "lessons", "time", "i", "ai"];
  const secs = keys.map((key, n) => ({ id: n + 1, name: key, kind: "page", ord: n + 1, key }));
  const posts = secs.map((s) => ({ id: s.id, slug: `${s.key}-a`, title: "T".repeat(140), date: "2026-12-10", sectionId: s.id, status: "live", body: "Body." }));
  const files = build({ sections: secs, posts }, templates);
  for (const key of ["decisions", "lessons", "time"]) {
    assert.ok(files.get(`${key}.html`).includes(".lj-r .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis"), key);
  }
  assert.ok(files.get("journal.html").includes(".e.lj-r a.lj{white-space:nowrap;overflow:hidden;text-overflow:ellipsis"));
  for (const key of ["i", "ai"]) assert.ok(files.get(`${key}.html`).includes("h2{overflow-wrap:anywhere}"), key);
});
