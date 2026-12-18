import { test } from "node:test";
import assert from "node:assert/strict";
import { build, orderPosts } from "../app/builder/build.mjs";

const sections = [{ id: 1, name: "Learning journal", kind: "page", ord: 1, key: "journal" }];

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

const templates = {
  post: (p) => "POST:" + p.slug,
  index: ({ posts }) => "INDEX:" + posts.map((p) => p.slug).join(","),
};

const a = post({ id: 1, slug: "a", date: "2026-12-01" });
const b = post({ id: 2, slug: "b", date: "2026-12-18" });
const c = post({ id: 10, slug: "c", date: "2026-12-18" });

test("orderPosts sorts by date desc, then id desc numerically", () => {
  const nine = post({ id: 9, slug: "nine", date: "2026-12-18" });
  const ten = post({ id: 10, slug: "ten", date: "2026-12-18" });
  assert.deepEqual(
    orderPosts([nine, ten]).map((p) => p.slug),
    ["ten", "nine"],
  );
  assert.deepEqual(
    orderPosts([a, b, c]).map((p) => p.slug),
    ["c", "b", "a"],
  );
});

test("orderPosts returns a new array and does not mutate its input", () => {
  const input = [a, b, c];
  const before = input.map((p) => p.slug);
  const result = orderPosts(input);
  assert.notEqual(result, input);
  assert.deepEqual(input.map((p) => p.slug), before);
});

test("build returns a Map keyed by index.html and p/<slug>.html for publishable posts only", () => {
  const draft = post({ id: 4, slug: "draft-one", status: "draft" });
  const orphan = post({ id: 5, slug: "orphan-one", sectionId: 99 });
  const files = build({ sections, posts: [a, b, c, draft, orphan] }, templates);
  assert.ok(files instanceof Map);
  assert.deepEqual(
    [...files.keys()].sort(),
    ["index.html", "p/a.html", "p/b.html", "p/c.html"],
  );
});

test("a draft post has no file and is not in the index", () => {
  const draft = post({ id: 4, slug: "secret-draft", date: "2026-12-30", status: "draft" });
  const files = build({ sections, posts: [a, draft] }, templates);
  assert.equal(files.has("p/secret-draft.html"), false);
  assert.equal(files.get("index.html"), "INDEX:a");
});

test("an orphan post has no file and is not in the index", () => {
  const orphan = post({ id: 5, slug: "lost", date: "2026-12-30", sectionId: 99 });
  const files = build({ sections, posts: [a, orphan] }, templates);
  assert.equal(files.has("p/lost.html"), false);
  assert.equal(files.get("index.html"), "INDEX:a");
});

test("index lists slugs in (date desc, id desc) order", () => {
  const files = build({ sections, posts: [a, b, c] }, templates);
  assert.equal(files.get("index.html"), "INDEX:c,b,a");
});

test("post file content comes from the post template", () => {
  const files = build({ sections, posts: [a] }, templates);
  assert.equal(files.get("p/a.html"), "POST:a");
});

test("zero publishable posts yields only index.html with an empty index", () => {
  const draft = post({ id: 4, slug: "d", status: "draft" });
  const files = build({ sections, posts: [draft] }, templates);
  assert.deepEqual([...files.keys()], ["index.html"]);
  assert.equal(files.get("index.html"), "INDEX:");
});

test("a live publishable post with an invalid slug makes build throw", () => {
  for (const slug of ["../x", "A b"]) {
    const bad = post({ id: 6, slug });
    assert.throws(() => build({ sections, posts: [bad] }, templates), Error);
  }
});

test("a draft post with an invalid slug is ignored (no throw)", () => {
  const draft = post({ id: 6, slug: "../x", status: "draft" });
  const files = build({ sections, posts: [a, draft] }, templates);
  assert.deepEqual(
    [...files.keys()].sort(),
    ["index.html", "p/a.html"],
  );
});

test("build does not mutate the snapshot", () => {
  const snapshot = { sections, posts: [a, b, c] };
  const copy = structuredClone(snapshot);
  build(snapshot, templates);
  assert.deepEqual(snapshot, copy);
});
