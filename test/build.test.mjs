import { test } from "node:test";
import assert from "node:assert/strict";
import { build, orderPosts } from "../app/builder/build.mjs";

const sections = [
  { id: 1, name: "Learning journal", kind: "page", ord: 1, key: "journal" },
  { id: 2, name: "Decisions", kind: "page", ord: 2, key: "decisions" },
  { id: 3, name: "Cat A", kind: "category", ord: 3 },
  { id: 4, name: "Cat B", kind: "category", ord: 4 },
  { id: 5, name: "Empty", kind: "category", ord: 5 },
];

function post(overrides) {
  return {
    id: 1,
    slug: "a",
    title: "A",
    date: "2026-12-01",
    sectionId: 1,
    status: "live",
    body: "",
    ...overrides,
  };
}

// Pure serialisers, so every assertion can be exact.
const postStub = (a) =>
  "POST:" + a.selected.post.slug + ":n=" + a.selected.number + ":back=" + a.back.href + "," + a.back.label +
  ":newer=" + (a.selected.newer ? a.selected.newer.href : "-") + ":older=" + (a.selected.older ? a.selected.older.href : "-");
const listStub = (a) => "LIST:" + a.title + ":" + a.rows.map((r) => r.number + "=" + r.title).join(",");
const templates = {
  index: (a) =>
    "INDEX:" + a.posts.map((p) => p.slug).join(",") + "|" + a.nav.map((n) => n.href).join(","),
  list: listStub,
  post: postStub,
  // Page sections render through section(key, input); the journal has its own renderer.
  section: (key, a) => (a.mode === "post" ? postStub(a) : listStub(a)),
  journal: (a) =>
    a.mode === "post"
      ? postStub(a)
      : "LIST:" + a.title + ":" + a.months.flatMap((m) => m.entries).map((e) => "null=" + e.title).join(","),
  about: (a) => "ABOUT:" + a.key + ":" + a.posts.map((p) => p.slug).join(","),
  consolidations: (a) =>
    "CONS:" + a.rows.map((r) => r.sectionName + "/" + r.number + "/" + r.date + "/" + r.title).join(","),
};

// Cat A (id 3): a1 is number 1; a2 and a3 share a date, so id breaks the tie (a2 = 2, a3 = 3).
const a1 = post({ id: 1, slug: "a1", title: "A1", date: "2026-12-01", sectionId: 3 });
const a2 = post({ id: 2, slug: "a2", title: "A2", date: "2026-12-18", sectionId: 3 });
const a3 = post({ id: 10, slug: "a3", title: "A3", date: "2026-12-18", sectionId: 3 });
// Cat B (id 4): b1 is number 1.
const b1 = post({ id: 3, slug: "b1", title: "B1", date: "2026-12-10", sectionId: 4 });
// Page "journal" (id 1): j1.
const j1 = post({ id: 4, slug: "j1", title: "J1", date: "2026-12-05", sectionId: 1 });
// Page "decisions" (id 2) and category "Empty" (id 5) have no posts.

const posts = [a1, a2, a3, b1, j1];

test("orderPosts sorts by date desc, then id desc numerically", () => {
  const nine = post({ id: 9, slug: "nine", date: "2026-12-18" });
  const ten = post({ id: 10, slug: "ten", date: "2026-12-18" });
  assert.deepEqual(
    orderPosts([nine, ten]).map((p) => p.slug),
    ["ten", "nine"],
  );
  assert.deepEqual(
    orderPosts([a1, a2, a3]).map((p) => p.slug),
    ["a3", "a2", "a1"],
  );
});

test("orderPosts returns a new array and does not mutate its input", () => {
  const input = [a1, a2, a3];
  const before = input.map((p) => p.slug);
  const result = orderPosts(input);
  assert.notEqual(result, input);
  assert.deepEqual(input.map((p) => p.slug), before);
});

test("build returns a Map with exactly the expected keys", () => {
  const files = build({ sections, posts }, templates);
  assert.ok(files instanceof Map);
  assert.deepEqual(
    [...files.keys()].sort(),
    [
      "c/3.html",
      "c/4.html",
      "c/5.html",
      "consolidations.html",
      "decisions.html",
      "index.html",
      "journal.html",
      "p/a1.html",
      "p/a2.html",
      "p/a3.html",
      "p/b1.html",
      "p/j1.html",
    ].sort(),
  );
});

test("index lists publishable posts newest first, with nav Consolidations, then categories, then pages", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(
    files.get("index.html"),
    "INDEX:a3,a2,b1,j1,a1|/consolidations,/c/3,/c/4,/c/5,/journal,/decisions",
  );
});

test("every page section gets its list at <key>.html, even when empty", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(files.get("journal.html"), "LIST:Learning journal:null=J1");
  assert.equal(files.get("decisions.html"), "LIST:Decisions:");
});

test("every category section gets its list at c/<id>.html, even when empty, newest first with numbers", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(files.get("c/3.html"), "LIST:Cat A:3=A3,2=A2,1=A1");
  assert.equal(files.get("c/4.html"), "LIST:Cat B:1=B1");
  assert.equal(files.get("c/5.html"), "LIST:Empty:");
});

test("numbering runs 1..n by (date, id) ascending", () => {
  const files = build({ sections, posts }, templates);
  assert.match(files.get("p/a1.html"), /:n=1:/);
  assert.match(files.get("p/a2.html"), /:n=2:/);
  assert.match(files.get("p/a3.html"), /:n=3:/);
});

test("a draft or an orphan does not change numbers and appears in no file", () => {
  const draft = post({ id: 6, slug: "dr-draft", title: "DRAFT", date: "2026-11-01", sectionId: 3, status: "draft" });
  const orphan = post({ id: 7, slug: "orphan-x", title: "ORPHAN", date: "2026-12-02", sectionId: 99 });
  const files = build({ sections, posts: [...posts, draft, orphan] }, templates);
  assert.equal(files.get("c/3.html"), "LIST:Cat A:3=A3,2=A2,1=A1");
  assert.match(files.get("p/a1.html"), /:n=1:/);
  assert.equal(files.get("index.html"), "INDEX:a3,a2,b1,j1,a1|/consolidations,/c/3,/c/4,/c/5,/journal,/decisions");
  assert.equal(files.get("consolidations.html"), "CONS:Cat A/3/2026-12-18/A3,Cat A/2/2026-12-18/A2,Cat B/1/2026-12-10/B1,Cat A/1/2026-12-01/A1");
  assert.equal(files.has("p/dr-draft.html"), false);
  assert.equal(files.has("p/orphan-x.html"), false);
  for (const text of files.values()) {
    assert.equal(text.includes("DRAFT"), false);
    assert.equal(text.includes("ORPHAN"), false);
    assert.equal(text.includes("dr-draft"), false);
    assert.equal(text.includes("orphan-x"), false);
  }
});

test("newer and older stay within the own section and are null at the ends", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(files.get("p/a1.html"), "POST:a1:n=1:back=/c/3,Cat A:newer=/p/a2:older=-");
  assert.equal(files.get("p/a2.html"), "POST:a2:n=2:back=/c/3,Cat A:newer=/p/a3:older=/p/a1");
  assert.equal(files.get("p/a3.html"), "POST:a3:n=3:back=/c/3,Cat A:newer=-:older=/p/a2");
  // b1 sits between a2 and j1 in the index, but has no neighbours in its own section.
  assert.equal(files.get("p/b1.html"), "POST:b1:n=1:back=/c/4,Cat B:newer=-:older=-");
});

test("post back links: category posts to /c/<id>, page posts to /<key>", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(files.get("p/a1.html").includes(":back=/c/3,Cat A:"), true);
  assert.equal(files.get("p/j1.html"), "POST:j1:n=null:back=/journal,Learning journal:newer=-:older=-");
});

test("consolidations lists category posts only, newest first, with category name, date and number", () => {
  const files = build({ sections, posts }, templates);
  assert.equal(
    files.get("consolidations.html"),
    "CONS:Cat A/3/2026-12-18/A3,Cat A/2/2026-12-18/A2,Cat B/1/2026-12-10/B1,Cat A/1/2026-12-01/A1",
  );
});

test("removing a category: its list, post files and consolidations rows go, other categories keep numbers", () => {
  const remaining = sections.filter((s) => s.id !== 4);
  const files = build({ sections: remaining, posts }, templates);
  assert.equal(files.has("c/4.html"), false);
  assert.equal(files.has("p/b1.html"), false);
  assert.equal(files.get("c/3.html"), "LIST:Cat A:3=A3,2=A2,1=A1");
  assert.equal(files.get("c/5.html"), "LIST:Empty:");
  assert.equal(files.get("consolidations.html"), "CONS:Cat A/3/2026-12-18/A3,Cat A/2/2026-12-18/A2,Cat A/1/2026-12-01/A1");
  assert.equal(files.get("index.html"), "INDEX:a3,a2,j1,a1|/consolidations,/c/3,/c/5,/journal,/decisions");
  assert.match(files.get("p/a1.html"), /:n=1:/);
});

test("a live publishable post with an invalid slug makes build throw", () => {
  for (const slug of ["../x", "A b"]) {
    const bad = post({ id: 6, slug, sectionId: 3 });
    assert.throws(() => build({ sections, posts: [bad] }, templates), Error);
  }
});

test("a draft or orphan with an invalid slug is ignored (no throw)", () => {
  const draft = post({ id: 6, slug: "../x", sectionId: 3, status: "draft" });
  const orphan = post({ id: 7, slug: "A b", sectionId: 99 });
  const files = build({ sections, posts: [a1, draft, orphan] }, templates);
  assert.equal(files.has("p/a1.html"), true);
  assert.equal(files.has("p/../x.html"), false);
});

test("zero publishable posts yields empty index and empty lists, but all section files", () => {
  const draft = post({ id: 4, slug: "d", sectionId: 3, status: "draft" });
  const files = build({ sections, posts: [draft] }, templates);
  assert.equal(
    files.get("index.html"),
    "INDEX:|/consolidations,/c/3,/c/4,/c/5,/journal,/decisions",
  );
  assert.equal(files.get("c/3.html"), "LIST:Cat A:");
  assert.equal(files.get("consolidations.html"), "CONS:");
});

test("build does not mutate the snapshot", () => {
  const snapshot = { sections, posts };
  const copy = structuredClone(snapshot);
  build(snapshot, templates);
  assert.deepEqual(snapshot, copy);
});
