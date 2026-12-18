import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify, uniqueSlug } from "../app/store/slug.mjs";

const SLUG_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test("slugify lowercases and joins words with single dashes", () => {
  assert.equal(slugify("Hello, World!"), "hello-world");
  assert.equal(slugify("  Many   spaces -- and---dashes "), "many-spaces-and-dashes");
});

test("slugify folds Polish letters to ASCII", () => {
  assert.equal(slugify("Zażółć gęślą jaźń"), "zazolc-gesla-jazn");
});

test("slugify falls back to 'post' when nothing usable remains", () => {
  assert.equal(slugify(""), "post");
  assert.equal(slugify("!!!"), "post");
});

test("slugify caps length at 80 without a trailing dash", () => {
  assert.equal(slugify("a".repeat(120)).length, 80);

  const long = slugify("word ".repeat(40));
  assert.equal(long.endsWith("-"), false);
  assert.ok(long.length <= 80);
});

test("slugify always returns a clean slug", () => {
  const inputs = [
    "Hello, World!",
    "  Many   spaces -- and---dashes ",
    "Zażółć gęślą jaźń",
    "",
    "!!!",
    "a".repeat(120),
    "word ".repeat(40),
    "Mixed 123 ÄÖÜ ß — 日本語 ✓",
  ];
  for (const input of inputs) {
    assert.match(slugify(input), SLUG_SHAPE, `input: ${JSON.stringify(input)}`);
  }
});

test("uniqueSlug returns the base slug when it is free", () => {
  assert.equal(uniqueSlug("Hello", []), "hello");
});

test("uniqueSlug appends -2, -3, ... for the first free suffix", () => {
  assert.equal(uniqueSlug("Hello", ["hello"]), "hello-2");
  assert.equal(uniqueSlug("Hello", ["hello", "hello-2"]), "hello-3");
});

test("uniqueSlug accepts any iterable of taken slugs", () => {
  assert.equal(uniqueSlug("Hello", new Set(["hello", "hello-2"])), "hello-3");
});
