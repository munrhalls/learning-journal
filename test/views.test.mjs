import { test } from "node:test";
import assert from "node:assert/strict";
import { sectionViews } from "../app/builder/views.mjs";

const cat5 = { id: 5, name: "Notes", kind: "category", ord: 1, key: "notes" };
const cat6 = { id: 6, name: "Ideas", kind: "category", ord: 2, key: "ideas" };
const journal = { id: 1, name: "Learning journal", kind: "page", ord: 3, key: "journal" };
const about = { id: 2, name: "About", kind: "page", ord: 4, key: "about" };

function post(overrides) {
  return {
    id: 1,
    slug: "a",
    title: "A",
    date: "2026-12-01",
    sectionId: 5,
    status: "live",
    body: "",
    ...overrides,
  };
}

function rowsOf(views, sectionId) {
  return views.lists.find((list) => list.section.id === sectionId).rows;
}

test("category numbers run 1..n by (date, id) ascending; rows list newest first", () => {
  const posts = [
    post({ id: 1, slug: "p1", date: "2026-12-01" }),
    post({ id: 2, slug: "p2", date: "2026-12-03" }),
    post({ id: 10, slug: "p10", date: "2026-12-03" }),
    post({ id: 3, slug: "p3", date: "2026-12-02" }),
  ];
  const rows = rowsOf(sectionViews({ sections: [cat5], posts }), 5);
  assert.deepEqual(rows.map((row) => row.post.id), [10, 2, 3, 1]);
  assert.deepEqual(rows.map((row) => row.number), [4, 3, 2, 1]);
});

test("ids compare numerically, so 10 comes after 9 on the same date", () => {
  const posts = [
    post({ id: 10, slug: "ten", date: "2026-12-18" }),
    post({ id: 9, slug: "nine", date: "2026-12-18" }),
  ];
  const rows = rowsOf(sectionViews({ sections: [cat5], posts }), 5);
  assert.deepEqual(rows.map((row) => [row.post.id, row.number]), [
    [10, 2],
    [9, 1],
  ]);
});

test("a draft is not listed and does not shift numbers; making it live renumbers by (date, id)", () => {
  const a = post({ id: 1, slug: "a", date: "2026-12-01" });
  const b = post({ id: 2, slug: "b", date: "2026-12-03" });
  const draft = post({ id: 3, slug: "d", date: "2026-12-02", status: "draft" });

  const before = rowsOf(sectionViews({ sections: [cat5], posts: [a, b, draft] }), 5);
  assert.deepEqual(before.map((row) => [row.post.id, row.number]), [
    [2, 2],
    [1, 1],
  ]);

  const live = { ...draft, status: "live" };
  const after = rowsOf(sectionViews({ sections: [cat5], posts: [a, b, live] }), 5);
  assert.deepEqual(after.map((row) => [row.post.id, row.number]), [
    [2, 3],
    [3, 2],
    [1, 1],
  ]);
});

test("a live post whose sectionId matches no section appears in no list and not in consolidations", () => {
  const orphan = post({ id: 7, slug: "lost", sectionId: 99, date: "2026-12-05" });
  const views = sectionViews({ sections: [cat5, journal], posts: [orphan] });
  assert.deepEqual(views.lists.flatMap((list) => list.rows), []);
  assert.deepEqual(views.consolidations, []);
});

test("page sections have null numbers, newest first, with newer and older computed", () => {
  const p1 = post({ id: 1, slug: "j1", sectionId: 1, date: "2026-12-01" });
  const p2 = post({ id: 2, slug: "j2", sectionId: 1, date: "2026-12-02" });
  const views = sectionViews({ sections: [journal, about], posts: [p1, p2] });
  const rows = rowsOf(views, 1);
  assert.deepEqual(rows.map((row) => row.post.id), [2, 1]);
  assert.deepEqual(rows.map((row) => row.number), [null, null]);
  assert.equal(rows[0].newer, null);
  assert.deepEqual(rows[0].older, { post: p1, number: null });
  assert.deepEqual(rows[1].newer, { post: p2, number: null });
  assert.equal(rows[1].older, null);
});

test("a page section with no posts gives an entry with rows []", () => {
  const views = sectionViews({ sections: [journal, about], posts: [] });
  assert.deepEqual(views.lists[1], { section: about, rows: [] });
});

test("newer and older stay inside the section when categories interleave", () => {
  const x1 = post({ id: 1, slug: "x1", sectionId: 5, date: "2026-12-01" });
  const y2 = post({ id: 2, slug: "y2", sectionId: 6, date: "2026-12-02" });
  const x3 = post({ id: 3, slug: "x3", sectionId: 5, date: "2026-12-03" });
  const y4 = post({ id: 4, slug: "y4", sectionId: 6, date: "2026-12-04" });
  const x5 = post({ id: 5, slug: "x5", sectionId: 5, date: "2026-12-05" });
  const views = sectionViews({ sections: [cat5, cat6], posts: [x1, y2, x3, y4, x5] });
  const rows = rowsOf(views, 5);
  assert.deepEqual(rows.map((row) => row.post.id), [5, 3, 1]);

  assert.equal(rows[0].newer, null);
  assert.deepEqual(rows[0].older, { post: x3, number: 2 });

  assert.deepEqual(rows[1], {
    post: x3,
    number: 2,
    newer: { post: x5, number: 3 },
    older: { post: x1, number: 1 },
  });

  assert.deepEqual(rows[2].newer, { post: x3, number: 2 });
  assert.equal(rows[2].older, null);
});

test("consolidations merge category rows newest first with their own number and section", () => {
  const p = post({ id: 1, slug: "p", sectionId: 5, date: "2026-12-01" });
  const q = post({ id: 2, slug: "q", sectionId: 6, date: "2026-12-02" });
  const r = post({ id: 3, slug: "r", sectionId: 1, date: "2026-12-03" });
  const s = post({ id: 4, slug: "s", sectionId: 5, date: "2026-12-04", status: "draft" });
  const views = sectionViews({ sections: [cat5, cat6, journal], posts: [p, q, r, s] });
  assert.deepEqual(views.consolidations, [
    { post: q, number: 1, section: cat6 },
    { post: p, number: 1, section: cat5 },
  ]);
});

test("sectionViews does not mutate the snapshot", () => {
  const snapshot = {
    sections: [cat5, cat6, journal],
    posts: [
      post({ id: 1, slug: "p", sectionId: 5, date: "2026-12-01" }),
      post({ id: 2, slug: "q", sectionId: 6, date: "2026-12-02" }),
      post({ id: 3, slug: "r", sectionId: 1, date: "2026-12-03" }),
      post({ id: 4, slug: "s", sectionId: 5, date: "2026-12-04", status: "draft" }),
    ],
  };
  const copy = structuredClone(snapshot);
  sectionViews(snapshot);
  assert.deepEqual(snapshot, copy);
});

test("an empty snapshot gives empty lists and consolidations", () => {
  assert.deepEqual(sectionViews({ sections: [], posts: [] }), {
    lists: [],
    consolidations: [],
  });
});
