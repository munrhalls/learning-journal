import { test } from "node:test";
import assert from "node:assert/strict";
import { renderList } from "../app/templates/list.mjs";
import { renderConsolidations } from "../app/templates/consolidations.mjs";

const back = { href: "/", label: "Home" };

test("list: a row with a number renders the number in <b> and the escaped title in a span", () => {
  const html = renderList({
    title: "data structures",
    back,
    rows: [{ href: "/e/3", title: "Third <em>entry</em>", number: 3 }],
  });
  assert.ok(html.includes('<a href="/e/3"><b>3</b><span>Third &lt;em&gt;entry&lt;/em&gt;</span></a>'));
});

test("list: a row with number null has no <b>", () => {
  const html = renderList({
    title: "data structures",
    back,
    rows: [{ href: "/e/x", title: "Untitled", number: null }],
  });
  assert.ok(html.includes('<a href="/e/x"><span>Untitled</span></a>'));
  assert.equal(html.includes("<b>"), false);
});

test("list: titles and hrefs are escaped, script never appears raw", () => {
  const html = renderList({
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
  const html = renderList({ title: "data structures", back, rows: [] });
  assert.ok(html.includes('<p class="empty">No posts yet.</p>'));
  assert.equal(html.includes('class="rows"'), false);
});

test("list: header back link points to the given href with the given label", () => {
  const html = renderList({
    title: "data structures",
    back: { href: "/consolidations", label: "Consolidations" },
    rows: [],
  });
  assert.ok(html.includes('<a class="bk" href="/consolidations">'));
  assert.ok(html.includes("<span>Consolidations</span>"));
  assert.ok(html.includes('<header class="h">'));
});

test("list: document title is the escaped title", () => {
  const html = renderList({ title: "Data & <structures>", back, rows: [] });
  assert.ok(html.includes("<title>Data &amp; &lt;structures&gt;</title>"));
  assert.ok(html.includes("<h1>Data &amp; &lt;structures&gt;</h1>"));
});

test("consolidations: meta line is 'Name · Dec 7' with the escaped name", () => {
  const html = renderConsolidations({
    rows: [
      { href: "/e/7", title: "Latest", number: 7, categoryName: "UX & design", date: "2026-12-07" },
    ],
  });
  assert.ok(html.includes('<div class="m">UX &amp; design · Dec 7</div>'));
});

test("consolidations: number and escaped title are inside .t", () => {
  const html = renderConsolidations({
    rows: [
      { href: "/e/7", title: "Latest <entry>", number: 7, categoryName: "data structures", date: "2026-12-07" },
    ],
  });
  assert.ok(html.includes('<div class="t"><b>7</b>Latest &lt;entry&gt;</div>'));
});

test("consolidations: rows keep the given order", () => {
  const html = renderConsolidations({
    rows: [
      { href: "/e/first", title: "First", number: 1, categoryName: "a", date: "2026-12-07" },
      { href: "/e/second", title: "Second", number: 2, categoryName: "b", date: "2026-12-05" },
      { href: "/e/third", title: "Third", number: 3, categoryName: "c", date: "2026-11-30" },
    ],
  });
  const i1 = html.indexOf('href="/e/first"');
  const i2 = html.indexOf('href="/e/second"');
  const i3 = html.indexOf('href="/e/third"');
  assert.ok(i1 !== -1 && i2 !== -1 && i3 !== -1);
  assert.ok(i1 < i2 && i2 < i3);
});

test("consolidations: link hrefs are present on the .r rows", () => {
  const html = renderConsolidations({
    rows: [
      { href: "/e/7", title: "Latest", number: 7, categoryName: "data structures", date: "2026-12-07" },
    ],
  });
  assert.ok(html.includes('<a class="r" href="/e/7">'));
});

test("consolidations: body has class 'cons'", () => {
  const html = renderConsolidations({ rows: [] });
  assert.ok(html.includes('<body class="cons">'));
});

test("consolidations: back link goes to '/' with label 'Home'", () => {
  const html = renderConsolidations({ rows: [] });
  assert.ok(html.includes('<a class="bk" href="/">'));
  assert.ok(html.includes("<span>Home</span>"));
});

test("consolidations: empty rows show 'No consolidations yet.'", () => {
  const html = renderConsolidations({ rows: [] });
  assert.ok(html.includes('<p class="empty">No consolidations yet.</p>'));
});
