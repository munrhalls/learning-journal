import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBody } from "../app/templates/body.mjs";
import { renderPost } from "../app/templates/post.mjs";

const origin = "https://journal-media.munrhalls.com";
const prefix = origin + "/" + "a".repeat(32);
const image = prefix + "/1200x600/1200.webp";
const video = "https://www.youtube.com/watch?v=abc12345_-Z&t=15";

function page(body) {
  const post = { title: "Test", date: "2026-12-18", body };
  return renderPost({
    mode: "post", title: "Test", name: "Cat", back: { href: "/c/1", label: "Cat" }, rail: { items: [] },
    rows: [{ href: "/p/t", title: "Test", number: null, date: post.date }], selectedIndex: 0,
    selected: { post, number: null, href: "/p/t", newer: null, older: null },
  });
}

test("Markdown headings, inline formatting, lists, links and escaped code", () => {
  const html = renderBody([
    "## A heading", "", "One **bold** [link](https://example.org/a?x=1&b=2)",
    "", "- *first*", "- `second`", "", "1. numbered", "", "```js", "<b> &", "```",
  ].join("\n"));
  assert.match(html, /<h2>A heading<\/h2>/);
  assert.match(html, /<p>One <strong>bold<\/strong> <a href="https:\/\/example.org\/a\?x=1&amp;b=2">link<\/a><\/p>/);
  assert.match(html, /<ul>\s*<li><em>first<\/em><\/li>\s*<li><code>second<\/code><\/li>/);
  assert.match(html, /<ol>\s*<li>numbered<\/li>/);
  assert.match(html, /<pre><code[^>]*>&lt;b&gt; &amp;\n<\/code><\/pre>/);
});

test("HTML, executable links, external images and injected attributes stay inert", () => {
  for (const body of [
    '<script>alert(1)</script><img src=x onerror=alert(1)>',
    "[x](JaVaScRiPt:alert%281%29)", "[x](javascript&#58;alert(1))",
    "[x](data:text/html;base64,YQ==)", "[x](file:///etc/hosts)",
    "![x](https://outside.example/a.webp)", "![x](" + image + "?other)",
    "![x](data:image/png;base64,abc)", "![x](" + prefix + "/0x1/0.webp)",
    "![x](" + prefix + "/1200x600/960.webp)",
  ]) {
    assert.doesNotMatch(renderBody(body), /<(script|img|a|iframe)\b/i, body);
  }
  assert.match(renderBody('![" onerror="bad](' + image + ')'), /alt="&quot; onerror=&quot;bad"/);
});

test("uploaded images reserve space, use the actual variants and preconnect only on media posts", () => {
  const html = page("![Diagram](" + image + ")\n\n![Small](" + prefix + "/90x30/90.webp)");
  assert.ok(html.includes('<link rel="preconnect" href="' + origin + '">'));
  assert.ok(!page("plain").includes("preconnect"));
  assert.ok(html.includes('src="' + image + '"'));
  assert.ok(html.includes('srcset="' + [480, 960, 1200].map(w => prefix + "/1200x600/" + w + ".webp " + w + "w").join(", ") + '"'));
  assert.match(html, /sizes="[^"]*100vw - 24px[^"]*"/);
  assert.match(html, /width="1200" height="600"/);
  assert.match(html, /<img [^>]*alt="Small"[^>]*loading="lazy"/);
  assert.doesNotMatch(html, /90x30\/480/);
});

test("only whole YouTube lines render play buttons, even between paragraphs", () => {
  for (const link of [video, "https://youtu.be/abc12345_-Z?si=123", "https://m.youtube.com/shorts/abc12345_-Z"]) {
    const html = page("Before\n" + link + "\nAfter");
    assert.match(html, /<p>Before<\/p>\s*<button [^>]*data-youtube="abc12345_-Z"/);
    assert.match(html, /i\.ytimg\.com\/vi\/abc12345_-Z\/hqdefault\.jpg/);
    assert.match(html, /<\/button>\s*<p>After<\/p>/);
    assert.doesNotMatch(html, /<iframe/i);
    assert.match(html, /www\.youtube-nocookie\.com\/embed\//);
  }
  for (const text of [
    "watch " + video, video + " here", "```\n" + video + "\n```", "    " + video,
    "https://youtube.com.example.org/watch?v=abc12345_-Z", "https://youtube.com@bad.org/watch?v=abc12345_-Z",
    "https://youtu.be/not_valid", "https://youtu.be/abc12345_-Z/extra", "https://vimeo.com/123",
  ]) {
    assert.doesNotMatch(page(text), /<button|youtube-nocookie|i\.ytimg|<script/, text);
  }
});
