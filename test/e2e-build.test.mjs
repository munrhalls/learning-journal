import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "../app/builder/build.mjs";
import { isOrphan } from "../app/store/predicates.mjs";
import { createMemoryRunner } from "../app/store/memory-run.mjs";
import { createStore } from "../app/store/store.mjs";
import { templates } from "../app/templates/templates.mjs";

async function fixture() {
  const store = createStore(await createMemoryRunner());
  const journal = (await store.listSections()).find((section) => section.key === "journal");
  const a = await store.saveSection({ name: "Data structures" });
  const b = await store.saveSection({ name: "Systems" });
  const save = (title, date, sectionId, status = "live") =>
    store.savePost({ title, date, status, sectionId });

  const one = await save("One", "2026-12-01", a.id);
  const two = await save("Two", "2026-12-03", a.id);
  const three = await save("Three", "2026-12-02", b.id);
  const journalOne = await save("Journal one", "2026-12-04", journal.id);
  const draft = await save("Draft secret", "2026-12-05", a.id, "draft");
  return { store, a, b, one, two, three, journalOne, draft };
}

async function siteOf(store) {
  return build(await store.snapshot(), templates);
}

async function orphanIds(store) {
  const sections = await store.listSections();
  return (await store.listPosts())
    .filter((post) => isOrphan(post, sections))
    .map((post) => post.id)
    .sort((x, y) => x - y);
}

test("the built site has the category, page and index files, and hides drafts", async () => {
  const { store, a, b, one, two, three, journalOne, draft } = await fixture();
  const files = await siteOf(store);

  for (const path of [
    `c/${a.id}.html`,
    `c/${b.id}.html`,
    "consolidations.html",
    "journal.html",
    "decisions.html",
    "index.html",
  ]) {
    assert.ok(files.has(path), path);
  }
  for (const post of [one, two, three, journalOne]) {
    assert.ok(files.has(`p/${post.slug}.html`), post.title);
  }
  assert.equal(files.has(`p/${draft.slug}.html`), false);
  for (const html of files.values()) assert.equal(html.includes("Draft secret"), false);
});

test("a category list numbers its posts oldest first, and post pages link their neighbours", async () => {
  const { store, a, one, two } = await fixture();
  const files = await siteOf(store);

  const list = files.get(`c/${a.id}.html`);
  assert.ok(list.includes("<b>2</b><span>Two</span>"));
  assert.ok(list.includes("<b>1</b><span>One</span>"));
  assert.ok(list.indexOf("Two") < list.indexOf("One"));

  const newest = files.get(`p/${two.slug}.html`);
  assert.ok(newest.includes("2&nbsp; Two"));
  assert.ok(newest.includes(`<a href="/p/${one.slug}"><span class="l">Older</span>`));
  assert.equal(newest.includes('<span class="l">Newer</span>'), false);

  const oldest = files.get(`p/${one.slug}.html`);
  assert.ok(oldest.includes(`<a href="/p/${two.slug}"><span class="l">Newer</span>`));
  assert.equal(oldest.includes('<span class="l">Older</span>'), false);
});

test("the consolidations page lists every category post, newest first", async () => {
  const { store } = await fixture();
  const cons = (await siteOf(store)).get("consolidations.html");

  const order = [">Two</a></div>", ">Three</a></div>", ">One</a></div>"].map((needle) => cons.indexOf(needle));
  assert.ok(order.every((index) => index !== -1));
  assert.ok(order[0] < order[1] && order[1] < order[2]);
  assert.ok(cons.includes("Data structures · Dec 3"));
  assert.ok(cons.includes("Systems · Dec 2"));
  assert.ok(cons.includes("Data structures · Dec 1"));
});

test("a page section lists its posts unnumbered, and its post page goes back to the page", async () => {
  const { store, journalOne } = await fixture();
  const files = await siteOf(store);

  const journal = files.get("journal.html");
  assert.ok(journal.includes('>Journal one</a>'));
  assert.equal(journal.includes("<b>"), false);

  const post = files.get(`p/${journalOne.slug}.html`);
  assert.ok(post.includes('<a class="lj-bk" href="/journal">'));
});

test("deleting a category removes its posts from the site and lists them as orphans", async () => {
  const { store, a, b, one, two, three, draft } = await fixture();
  await store.deleteSection(a.id);
  const files = await siteOf(store);

  assert.equal(files.has(`c/${a.id}.html`), false);
  assert.equal(files.has(`p/${one.slug}.html`), false);
  assert.equal(files.has(`p/${two.slug}.html`), false);
  assert.equal(files.has(`p/${three.slug}.html`), true);

  const cons = files.get("consolidations.html");
  assert.ok(cons.includes(">Three</a></div>"));
  assert.equal(cons.includes(">Two</a></div>"), false);
  assert.equal(cons.includes(">One</a></div>"), false);

  assert.deepEqual(await orphanIds(store), [one.id, two.id, draft.id].sort((x, y) => x - y));
  assert.ok(files.has(`c/${b.id}.html`));
});

test("moving an orphan back into a category rebuilds it under that category with its number", async () => {
  const { store, a, b, one, three } = await fixture();
  await store.deleteSection(a.id);
  await store.savePost({ ...one, sectionId: b.id });
  const files = await siteOf(store);

  const page = files.get(`p/${one.slug}.html`);
  assert.ok(page.includes("1&nbsp; One"));
  assert.ok(page.includes(`<a href="/p/${three.slug}"><span class="l">Newer</span>`));

  const list = files.get(`c/${b.id}.html`);
  assert.ok(list.includes("<b>2</b><span>Three</span>"));
  assert.ok(list.includes("<b>1</b><span>One</span>"));

  assert.equal((await orphanIds(store)).includes(one.id), false);
});

test("a new category gets an id above every id used before, and holds no orphans", async () => {
  const { store, a, b, two } = await fixture();
  await store.deleteSection(a.id);
  await store.deleteSection(b.id);
  const created = await store.saveSection({ name: "Fresh" });

  assert.ok(created.id > Math.max(a.id, b.id));

  const list = (await siteOf(store)).get(`c/${created.id}.html`);
  assert.equal(list.includes(`/p/${two.slug}`), false);
  assert.ok(list.includes("No posts yet."));
});
