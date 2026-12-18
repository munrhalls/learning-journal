import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, ValidationError, MAX_BODY_BYTES } from "../app/store/store.mjs";
import { lit } from "../app/store/sql.mjs";

// Fake D1 runner: records every SQL string and answers with the queued
// responses, one per call. Each response is the array of per-statement entries.
function fakeRun(...responses) {
  const calls = [];
  const run = async (sql) => {
    calls.push(sql);
    if (responses.length === 0) throw new Error("unexpected run() call");
    return responses.shift();
  };
  run.calls = calls;
  return run;
}

const sectionRow = { id: 1, name: "Journal", kind: "section", ord: 0, key: "journal" };
const postRow = {
  id: 7,
  slug: "hello",
  title: "Hello",
  date: "2026-01-02",
  section_id: 5,
  status: "live",
  body: "Body text",
};
const mappedPost = {
  id: 7,
  slug: "hello",
  title: "Hello",
  date: "2026-01-02",
  sectionId: 5,
  status: "live",
  body: "Body text",
};

test("snapshot makes exactly one run call and maps both result sets", async () => {
  const run = fakeRun([{ results: [sectionRow] }, { results: [postRow] }]);
  const store = createStore(run);

  const snap = await store.snapshot();

  assert.equal(run.calls.length, 1);
  assert.ok(run.calls[0].includes("FROM sections"));
  assert.ok(run.calls[0].includes("FROM posts"));
  assert.deepEqual(snap.sections, [{ id: 1, name: "Journal", kind: "section", ord: 0, key: "journal" }]);
  assert.deepEqual(snap.posts, [mappedPost]);
});

test("listSections maps rows to Section shape", async () => {
  const run = fakeRun([{ results: [sectionRow] }]);
  const sections = await createStore(run).listSections();

  assert.equal(run.calls.length, 1);
  assert.ok(run.calls[0].includes("FROM sections"));
  assert.deepEqual(sections, [{ id: 1, name: "Journal", kind: "section", ord: 0, key: "journal" }]);
});

test("listPosts maps section_id to sectionId", async () => {
  const run = fakeRun([{ results: [postRow] }]);
  const posts = await createStore(run).listPosts();

  assert.ok(run.calls[0].includes("FROM posts"));
  assert.deepEqual(posts, [mappedPost]);
});

test("getPost returns the mapped post", async () => {
  const run = fakeRun([{ results: [postRow] }]);
  const post = await createStore(run).getPost(7);

  assert.ok(run.calls[0].includes(`WHERE id = ${lit(7)}`));
  assert.deepEqual(post, mappedPost);
});

test("getPost resolves null when no row comes back", async () => {
  const run = fakeRun([{ results: [] }]);
  assert.equal(await createStore(run).getPost(7), null);
});

test("getPost rejects a non-integer id with ValidationError without calling run", async () => {
  const run = fakeRun();
  await assert.rejects(createStore(run).getPost("x"), ValidationError);
  assert.equal(run.calls.length, 0);
});

test("savePost create uses a unique slug and the journal section by default", async () => {
  const run = fakeRun(
    [{ results: [{ slug: "hello" }] }],
    [{ results: [postRow] }],
  );
  const post = await createStore(run).savePost({
    title: "Hello",
    date: "2026-01-02",
    status: "live",
    body: "Body text",
  });

  assert.equal(run.calls.length, 2);
  assert.ok(run.calls[0].includes("SELECT slug FROM posts"));
  const insert = run.calls[1];
  assert.ok(insert.includes("INSERT INTO posts"));
  assert.ok(insert.includes("RETURNING"));
  assert.ok(insert.includes(lit("hello-2")));
  assert.ok(insert.includes(lit("Hello")));
  assert.ok(insert.includes(lit("Body text")));
  assert.ok(insert.includes("key = 'journal'"));
  assert.deepEqual(post, mappedPost);
});

test("savePost create uses the given sectionId when present", async () => {
  const run = fakeRun(
    [{ results: [] }],
    [{ results: [postRow] }],
  );
  await createStore(run).savePost({
    title: "Hello",
    date: "2026-01-02",
    status: "draft",
    sectionId: 5,
  });

  const insert = run.calls[1];
  assert.ok(insert.includes(lit(5)));
  assert.ok(!insert.includes("key = 'journal'"));
});

test("savePost create defaults body to empty string", async () => {
  const run = fakeRun(
    [{ results: [] }],
    [{ results: [postRow] }],
  );
  await createStore(run).savePost({ title: "Hello", date: "2026-01-02", status: "draft" });

  assert.ok(run.calls[1].includes(lit("")));
});

test("savePost update runs one UPDATE, keeps the slug and returns the mapped post", async () => {
  const run = fakeRun([{ results: [postRow] }]);
  const post = await createStore(run).savePost({
    id: 7,
    title: "Hello",
    date: "2026-01-02",
    status: "live",
    body: "Body text",
  });

  assert.equal(run.calls.length, 1);
  const sql = run.calls[0];
  assert.ok(sql.includes("UPDATE posts SET"));
  assert.ok(sql.includes("WHERE id = 7"));
  assert.ok(sql.includes("RETURNING"));
  assert.ok(!sql.includes("slug ="));
  assert.deepEqual(post, mappedPost);
});

test("savePost update rejects with ValidationError when no row comes back", async () => {
  const run = fakeRun([{ results: [] }]);
  await assert.rejects(
    createStore(run).savePost({ id: 7, title: "Hello", date: "2026-01-02", status: "live" }),
    ValidationError,
  );
});

test("savePost rejects invalid input with ValidationError and never calls run", async () => {
  const bad = [
    { title: "" },
    { title: "   " },
    { title: "a".repeat(201) },
    { title: "Hello", date: "2026-02-30" },
    { title: "Hello", date: "2026-1-02" },
    { title: "Hello", status: "published" },
    { title: "Hello", body: "a".repeat(MAX_BODY_BYTES + 1) },
    { title: "Hello", id: "7" },
    { title: "Hello", sectionId: 1.5 },
  ];
  for (const fields of bad) {
    const run = fakeRun();
    const input = { date: "2026-01-02", status: "live", ...fields };
    await assert.rejects(createStore(run).savePost(input), ValidationError, JSON.stringify(fields).slice(0, 80));
    assert.equal(run.calls.length, 0);
  }
});

test("savePost accepts a body of exactly MAX_BODY_BYTES bytes", async () => {
  const run = fakeRun(
    [{ results: [] }],
    [{ results: [postRow] }],
  );
  await createStore(run).savePost({
    title: "Hello",
    date: "2026-01-02",
    status: "live",
    body: "a".repeat(MAX_BODY_BYTES),
  });
  assert.equal(run.calls.length, 2);
});

test("a hostile title only appears inside a hex literal", async () => {
  const hostile = "x'); DROP TABLE posts;--";
  const run = fakeRun(
    [{ results: [] }],
    [{ results: [postRow] }],
  );
  await createStore(run).savePost({ title: hostile, date: "2026-01-02", status: "draft" });

  for (const sql of run.calls) {
    assert.ok(!sql.includes("DROP TABLE"));
  }
  assert.ok(run.calls[1].includes(lit(hostile)));
});
