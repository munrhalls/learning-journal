import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, ValidationError } from "../app/store/store.mjs";
import { createMemoryRunner } from "../app/store/memory-run.mjs";
import { isOrphan } from "../app/store/predicates.mjs";

async function fresh() {
  const run = await createMemoryRunner();
  const store = createStore(run);
  return { store, run };
}

test("category ids are never reused", async () => {
  const { store } = await fresh();
  await store.saveSection({ name: "A" });
  const b = await store.saveSection({ name: "B" });
  const post = await store.savePost({
    title: "In B",
    date: "2026-12-01",
    status: "live",
    sectionId: b.id,
  });
  await store.deleteSection(b.id);
  const c = await store.saveSection({ name: "C" });

  assert.ok(c.id > b.id);
  assert.notEqual(c.id, b.id);

  const sections = await store.listSections();
  assert.equal(sections.some((s) => s.id === b.id), false);

  const kept = await store.getPost(post.id);
  assert.ok(kept);
  assert.equal(kept.sectionId, b.id);
  assert.equal(isOrphan(kept, sections), true);
  assert.notEqual(kept.sectionId, c.id);
});

test("saveSection creates a category at the end", async () => {
  const { store } = await fresh();
  const first = await store.saveSection({ name: "First" });
  const second = await store.saveSection({ name: "Second" });

  assert.equal(first.kind, "category");
  assert.equal(first.key, null);
  assert.equal(first.ord, 1);
  assert.equal(second.kind, "category");
  assert.equal(second.key, null);
  assert.equal(second.ord, 2);
});

test("saveSection renames", async () => {
  const { store } = await fresh();
  const cat = await store.saveSection({ name: "Old" });
  const renamed = await store.saveSection({ id: cat.id, name: "New" });

  assert.equal(renamed.id, cat.id);
  assert.equal(renamed.name, "New");
  assert.equal(renamed.kind, "category");
});

test("saveSection validates name", async () => {
  const { store } = await fresh();
  for (const name of ["", "   ", "x".repeat(41), 42, undefined]) {
    await assert.rejects(store.saveSection({ name }), ValidationError);
  }

  const max = await store.saveSection({ name: "x".repeat(40) });
  assert.equal(max.name.length, 40);

  const trimmed = await store.saveSection({ name: "  Trim me  " });
  assert.equal(trimmed.name, "Trim me");
});

test("page sections cannot be renamed or deleted", async () => {
  const { store } = await fresh();
  const journal = (await store.listSections()).find((s) => s.key === "journal");
  assert.ok(journal);

  await assert.rejects(store.saveSection({ id: journal.id, name: "X" }), ValidationError);
  await assert.rejects(store.deleteSection(journal.id), ValidationError);

  const after = (await store.listSections()).find((s) => s.key === "journal");
  assert.ok(after);
  assert.equal(after.name, "Learning journal");
});

test("deleteSection removes the category and leaves its posts", async () => {
  const { store } = await fresh();
  const cat = await store.saveSection({ name: "Gone" });
  const post = await store.savePost({
    title: "Stay",
    date: "2026-12-02",
    status: "live",
    sectionId: cat.id,
  });

  assert.deepEqual(await store.deleteSection(cat.id), { id: cat.id });

  const posts = await store.listPosts();
  assert.ok(posts.some((p) => p.id === post.id));

  await assert.rejects(store.deleteSection(999999), ValidationError);
});

test("setCategoryOrder stores the order", async () => {
  const { store } = await fresh();
  const a = await store.saveSection({ name: "A" });
  const b = await store.saveSection({ name: "B" });
  const c = await store.saveSection({ name: "C" });
  const pages = (await store.listSections()).filter((s) => s.kind === "page");

  const result = await store.setCategoryOrder([c.id, a.id, b.id]);
  const cats = result.filter((s) => s.kind === "category");
  assert.deepEqual(cats.map((s) => s.id), [c.id, a.id, b.id]);
  assert.deepEqual(cats.map((s) => s.ord), [1, 2, 3]);

  const listed = await store.listSections();
  assert.deepEqual(
    listed.filter((s) => s.kind === "category").map((s) => s.id),
    [c.id, a.id, b.id],
  );
  assert.deepEqual(result.filter((s) => s.kind === "page"), pages);
});

test("setCategoryOrder validates", async () => {
  const { store } = await fresh();
  const a = await store.saveSection({ name: "A" });

  for (const ids of [[], "nope", [a.id, a.id], [1.5], ["3"]]) {
    await assert.rejects(store.setCategoryOrder(ids), ValidationError);
  }

  const journal = (await store.listSections()).find((s) => s.key === "journal");
  assert.ok(journal);
  await store.setCategoryOrder([journal.id, 999999, a.id]);
  const after = (await store.listSections()).find((s) => s.key === "journal");
  assert.ok(after);
  assert.equal(after.ord, journal.ord);
});

test("deletePost removes the post", async () => {
  const { store } = await fresh();
  const post = await store.savePost({ title: "Bye", date: "2026-12-03", status: "draft" });

  assert.deepEqual(await store.deletePost(post.id), { id: post.id });
  assert.equal(await store.getPost(post.id), null);

  await assert.rejects(store.deletePost(999999), ValidationError);
});

test("a post can be moved between sections and out of orphans", async () => {
  const { store } = await fresh();
  const a = await store.saveSection({ name: "A" });
  const b = await store.saveSection({ name: "B" });
  const post = await store.savePost({
    title: "Move me",
    date: "2026-12-04",
    status: "live",
    body: "Body text",
    sectionId: a.id,
  });

  await store.deleteSection(a.id);
  const orphan = await store.getPost(post.id);
  assert.equal(isOrphan(orphan, await store.listSections()), true);

  const moved = await store.savePost({ ...orphan, sectionId: b.id });
  assert.equal(isOrphan(moved, await store.listSections()), false);
  assert.equal(moved.sectionId, b.id);
  assert.equal(moved.title, post.title);
  assert.equal(moved.date, post.date);
  assert.equal(moved.body, post.body);
  assert.equal(moved.slug, post.slug);
});
