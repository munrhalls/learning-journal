import { test } from "node:test";
import assert from "node:assert/strict";
import { renderList } from "../app/templates/list.mjs";
import { renderPost } from "../app/templates/post.mjs";
import { renderConsolidations } from "../app/templates/consolidations.mjs";

const back = { href: "/", label: "Home" };
// The designed pages are filled from the mocks; these defaults are the fields every page gets from the builder.
const list = (input) => renderList({ name: input.title, selected: null, rail: { items: [] }, ...input });
const cons = (input) =>
  renderConsolidations({ mode: "list", title: "Consolidations", name: "Consolidations", back, selected: null, rail: { items: [] }, ...input });

test("list: a row with a number renders the number in <b> and the escaped title in a span", () => {
  const html = list({
    title: "data structures",
    back,
    rows: [{ href: "/e/3", title: "Third <em>entry</em>", number: 3 }],
  });
  assert.ok(html.includes('<a href="/e/3"><b>3</b><span>Third &lt;em&gt;entry&lt;/em&gt;</span></a>'));
});

test("list: a row with number null has no <b>", () => {
  const html = list({
    title: "data structures",
    back,
    rows: [{ href: "/e/x", title: "Untitled", number: null }],
  });
  assert.ok(html.includes('<a href="/e/x"><span>Untitled</span></a>'));
  assert.equal(html.includes("<b>"), false);
});

test("list: titles and hrefs are escaped, script never appears raw", () => {
  const html = list({
    title: "<script>alert(1)</script>",
    back,
    rows: [
      { href: '/a"onmouseover="x', title: "<script>alert(2)</script>", number: 1 },
    ],
  });
  assert.equal(html.includes("<script>"), false);
  assert.ok(html.includes("&lt;script&gt;alert(2)&lt;/script&gt;"));
  assert.equal(html.includes('"onmouseover'), false);
});

test("list: empty rows give the 'No posts yet.' paragraph and no .rows div", () => {
  const html = list({ title: "data structures", back, rows: [] });
  assert.ok(html.includes("No posts yet."));
  assert.equal(html.includes("<b>"), false);
});

test("list: a list screen keeps the mock's Home back link to the landing", () => {
  const html = list({ title: "data structures", back, rows: [] });
  assert.ok(html.includes('<a class="lj-bk" href="/">'));
  assert.ok(html.includes("<span>Home</span>"));
});

test("list: a reading screen goes back to its own list with that list's name", () => {
  const html = renderPost({
    name: "Cat",
    rail: { items: [] },
    title: "Post",
    back: { href: "/c/3", label: "Cat <A>" },
    rows: [{ href: "/p/a", title: "Post", number: 1, date: "2026-12-07" }],
    selectedIndex: 0,
    selected: { post: { title: "Post", date: "2026-12-07", body: "Hello" }, number: 1, href: "/p/a", newer: null, older: null },
  });
  assert.ok(html.includes('<a class="lj-bk" href="/c/3">'));
  assert.ok(html.includes("<span>Cat &lt;A&gt;</span>"));
});

test("list: document title is the escaped title", () => {
  const html = list({ title: "Data & <structures>", back, rows: [] });
  assert.ok(html.includes("<title>Data &amp; &lt;structures&gt;</title>"));
  assert.ok(html.includes("<h1>Data &amp; &lt;structures&gt;"));
});

test("consolidations: meta line is 'Name · Dec 7' with the escaped name", () => {
  const html = cons({ rows: [{ href: "/p/7", title: "Latest", number: 7, sectionName: "UX & design", date: "2026-12-07" }] });
  assert.ok(html.includes('<div class="m">UX &amp; design · Dec 7</div>'));
});

test("consolidations: number and escaped title are inside .t, linked to the post", () => {
  const html = cons({ rows: [{ href: "/p/7", title: "Latest <entry>", number: 7, sectionName: "data structures", date: "2026-12-07" }] });
  assert.ok(html.includes('<div class="t"><b>7</b><a class="lj" href="/p/7">Latest &lt;entry&gt;</a></div>'));
});

test("consolidations: rows keep the given order", () => {
  const html = cons({
    rows: [
      { href: "/p/first", title: "First", number: 1, sectionName: "a", date: "2026-12-07" },
      { href: "/p/second", title: "Second", number: 2, sectionName: "b", date: "2026-12-05" },
      { href: "/p/third", title: "Third", number: 3, sectionName: "c", date: "2026-11-30" },
    ],
  });
  const at = ["first", "second", "third"].map((s) => html.indexOf(`href="/p/${s}"`));
  assert.ok(at.every((n) => n !== -1));
  assert.ok(at[0] < at[1] && at[1] < at[2]);
});

test("consolidations: back link goes to '/' with label 'Home'", () => {
  const html = cons({ rows: [] });
  assert.ok(html.includes('<a class="lj-bk" href="/">'));
  assert.ok(html.includes("<span>Home</span>"));
});

test("consolidations: empty rows show a plain empty note", () => {
  const html = cons({ rows: [] });
  assert.ok(html.includes("No posts yet."));
});
