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

test("renderPost returns a full escaped document", () => {
  const html = renderPost({
    slug: "s",
    title: "A <b> title",
    date: "2026-12-18",
    body: "hello",
  });
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes("<title>A &lt;b&gt; title</title>"));
  assert.ok(html.includes("<h1>A &lt;b&gt; title</h1>"));
  assert.ok(html.includes('<time datetime="2026-12-18">2026-12-18</time>'));
  assert.ok(html.includes("<p>hello</p>"));
  assert.ok(html.includes('<a href="/">'));
  assert.equal(html.includes("<b>"), false);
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

test("templates exposes exactly the post and index renderers", () => {
  assert.deepEqual(Object.keys(templates).sort(), ["index", "post"]);
  assert.equal(typeof templates.post, "function");
  assert.equal(typeof templates.index, "function");
});
