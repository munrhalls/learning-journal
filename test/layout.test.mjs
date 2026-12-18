import { test } from "node:test";
import assert from "node:assert/strict";
import { shortDate, longDate } from "../app/templates/format.mjs";
import { CSS, renderHeader, renderDocument } from "../app/templates/layout.mjs";

test("shortDate drops the leading zero and the year", () => {
  assert.equal(shortDate("2026-12-07"), "Dec 7");
  assert.equal(shortDate("2026-01-31"), "Jan 31");
  assert.equal(shortDate("2026-02-09"), "Feb 9");
});

test("longDate adds the year", () => {
  assert.equal(longDate("2026-12-07"), "Dec 7, 2026");
  assert.equal(longDate("2026-01-31"), "Jan 31, 2026");
});

test("date formatters throw on malformed input", () => {
  for (const bad of ["Dec 7", "2026-12", "2026-13-01", "2026-00-10", "20261207"]) {
    assert.throws(() => shortDate(bad), Error);
    assert.throws(() => longDate(bad), Error);
  }
});

test("renderHeader escapes the back label and href", () => {
  const html = renderHeader({ back: { href: '/t?a="1"', label: "a<b>" }, home: false });
  assert.ok(html.includes("a&lt;b&gt;"));
  assert.ok(!html.includes("a<b>"));
  assert.ok(html.includes("/t?a=&quot;1&quot;"));
});

test("renderHeader adds the bar class and home link only when home is true", () => {
  const withHome = renderHeader({ back: { href: "/", label: "Home" }, home: true });
  assert.ok(withHome.startsWith('<header class="h bar">'));
  assert.ok(withHome.includes('href="/" aria-label="Home"'));

  const noHome = renderHeader({ back: { href: "/", label: "Home" }, home: false });
  assert.ok(noHome.startsWith('<header class="h">'));
  assert.ok(!noHome.includes("bar"));
  assert.ok(!noHome.includes('aria-label="Home"'));
});

test("renderHeader never renders the magnifier", () => {
  const html = renderHeader({ back: { href: "/", label: "x" }, home: true });
  assert.ok(!html.includes("<circle"));
});

test("renderDocument builds a full page with the viewport meta and escaped title", () => {
  const html = renderDocument({ title: "a<b>", main: "<p>hi</p>" });
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes('<meta name="viewport" content="width=device-width,initial-scale=1">'));
  assert.ok(html.includes("<title>a&lt;b&gt;</title>"));
  assert.ok(html.includes("<body>\n<p>hi</p>\n</body>"));
});

test("renderDocument includes the CSS in a style element", () => {
  const html = renderDocument({ title: "t", main: "" });
  assert.ok(html.includes(`<style>${CSS}</style>`));
});

test("CSS sets the h1 spacing and the sticky header z-index", () => {
  assert.ok(CSS.includes("h1{margin:10px 12px 0;padding:0 0 4px;"));
  assert.ok(CSS.includes(".h.bar{position:sticky;top:0;z-index:1;"));
});

test("CSS gives list rows the frame-2 geometry", () => {
  assert.ok(!CSS.includes("min-height:22px"));
  assert.ok(CSS.includes(".rows a b{width:18px;"));
});

test("renderDocument sets the body class only when given", () => {
  assert.ok(renderDocument({ title: "t", main: "", bodyClass: "cons" }).includes('<body class="cons">'));
  const plain = renderDocument({ title: "t", main: "" });
  assert.ok(plain.includes("\n<body>\n"));
  assert.ok(!plain.includes("<body class"));
});
