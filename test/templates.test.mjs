import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml } from "../app/templates/escape.mjs";
import { renderBody } from "../app/templates/body.mjs";
import { renderPost } from "../app/templates/post.mjs";
import { renderIndex } from "../app/templates/index.mjs";
import { templates } from "../app/templates/templates.mjs";

test("escapeHtml escapes & < > \" ' exactly once", () => {
  assert.equal(
    escapeHtml('<a href="x">&\'</a>'),
    "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;",
  );
});

test("renderBody splits paragraphs on blank lines and breaks lines inside them", () => {
  assert.equal(renderBody("one\ntwo\n\n\nthree"), "<p>one<br>two</p>\n<p>three</p>");
});

test("renderBody returns an empty string for empty input", () => {
  assert.equal(renderBody(""), "");
});

test("renderBody escapes HTML in the body", () => {
  assert.equal(renderBody("<script>x</script>"), "<p>&lt;script&gt;x&lt;/script&gt;</p>");
});

test("renderBody treats \\r\\n line endings like \\n", () => {
  assert.equal(renderBody("one\r\ntwo\r\n\r\nthree"), renderBody("one\ntwo\n\nthree"));
});

// A post page is the designed reading screen (entry-end mock) filled with the post; one block per device size.
function postPage(overrides = {}) {
  const post = overrides.post ?? { title: "T", date: "2026-12-18", body: "hello" };
  const number = overrides.number ?? null;
  const back = overrides.back ?? { href: "/c/1", label: "Cat" };
  const newer = overrides.newer ?? null;
  const older = overrides.older ?? null;
  return renderPost({
    mode: "post",
    title: post.title,
    name: "Cat",
    back,
    rows: [{ href: "/p/t", title: post.title, number, date: post.date }],
    rail: { items: [] },
    selectedIndex: 0,
    selected: { post, number, href: "/p/t", newer, older },
  });
}

test("renderPost returns a full escaped document", () => {
  const html = postPage({ post: { title: "A <b> title", date: "2026-12-18", body: "hello" } });
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes("<title>A &lt;b&gt; title</title>"));
  assert.ok(html.includes("<h1>A &lt;b&gt; title</h1>"));
  assert.ok(html.includes("<p>hello</p>"));
  assert.equal(html.includes("<b>"), false);
});

test("renderPost prefixes the title with the number when given", () => {
  assert.ok(postPage({ number: 4, post: { title: "Title", date: "2026-12-18", body: "" } }).includes("<h1>4&nbsp; Title</h1>"));
  assert.ok(postPage({ post: { title: "Title", date: "2026-12-18", body: "" } }).includes("<h1>Title</h1>"));
});

test("renderPost shows the published date in long form", () => {
  const html = postPage({ post: { title: "T", date: "2026-12-07", body: "" } });
  assert.ok(html.includes('<div class="d">Published Dec 7, 2026</div>'));
});

test("renderPost renders the body inside the reading pane", () => {
  const html = postPage();
  const pane = html.indexOf("data-lj-pane");
  assert.ok(pane !== -1);
  assert.ok(pane < html.indexOf("<p>hello</p>"));
});

test("renderPost has no newer/older links when there is neither newer nor older", () => {
  assert.equal(postPage().includes("Newer"), false);
  assert.equal(postPage().includes("Older"), false);
});

test("renderPost lists newer before older, each with label, escaped title and href", () => {
  const html = postPage({
    newer: { href: "/p/n", title: "N <x>", number: 5 },
    older: { href: "/p/o", title: "O", number: 3 },
  });
  assert.ok(html.includes('<a href="/p/n"><span class="l">Newer</span><span class="r"><b>5</b>N &lt;x&gt;</span>'));
  assert.ok(html.includes('<a href="/p/o"><span class="l">Older</span><span class="r"><b>3</b>O</span>'));
  assert.ok(html.indexOf("Newer") < html.indexOf("Older"));
});

test("renderPost shows only the row for a single neighbour", () => {
  const newerOnly = postPage({ newer: { href: "/p/n", title: "N", number: null } });
  assert.ok(newerOnly.includes('<span class="l">Newer</span><span class="r">N</span>'));
  assert.equal(newerOnly.includes("Older"), false);

  const olderOnly = postPage({ older: { href: "/p/o", title: "O", number: null } });
  assert.ok(olderOnly.includes('<span class="l">Older</span><span class="r">O</span>'));
  assert.equal(olderOnly.includes("Newer"), false);
});

test("renderPost header has the back link and a Home link", () => {
  const html = postPage();
  assert.ok(html.includes('<a class="lj-bk" href="/c/1">'));
  assert.ok(html.includes("<span>Cat</span></a>"));
  assert.ok(html.includes('<a class="lj-hm" href="/" aria-label="Home">'));
});

test("renderIndex shows an empty note when there are no posts", () => {
  assert.ok(renderIndex({ posts: [] }).includes("No posts yet."));
});

test("renderIndex lists posts in the order given, escaped", () => {
  const html = renderIndex({
    posts: [
      { slug: "a", title: "T <1>", date: "2026-12-18" },
      { slug: "b", title: "U", date: "2026-12-17" },
    ],
  });
  assert.ok(html.includes('<a href="/p/a">T &lt;1&gt;</a>'));
  assert.ok(html.includes('<a href="/p/b">U</a>'));
  assert.ok(html.indexOf("/p/a") < html.indexOf("/p/b"));
});

test("renderIndex puts nav links after the heading, in order, escaped", () => {
  const html = renderIndex({
    posts: [],
    nav: [
      { href: "/a?x=1&y=2", label: "About <me>" },
      { href: "/b", label: "Back" },
    ],
  });
  assert.ok(
    html.includes(
      '<nav><ul><li><a href="/a?x=1&amp;y=2">About &lt;me&gt;</a></li><li><a href="/b">Back</a></li></ul></nav>',
    ),
  );
  assert.ok(html.indexOf("<h1>Learning Journal</h1>") < html.indexOf("<nav>"));
});

test("renderIndex has no nav when no nav items are given", () => {
  assert.equal(renderIndex({ posts: [] }).includes("<nav"), false);
});

test("templates exposes exactly the renderers the builder uses, each a function", () => {
  assert.deepEqual(Object.keys(templates).sort(), ["about", "consolidations", "index", "journal", "landing", "list", "post", "section"]);
  for (const render of Object.values(templates)) assert.equal(typeof render, "function");
});
