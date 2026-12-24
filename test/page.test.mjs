import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../app/admin/page.html", import.meta.url), "utf8");

test("the admin page script parses and every element it looks up exists", () => {
  const script = /<script>([\s\S]*)<\/script>/.exec(html)[1];
  assert.doesNotThrow(() => new Function(script));
  for (const [, id] of script.matchAll(/getElementById\("([^"]+)"\)/g)) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
});

test("the admin page carries the owner-facing labels and guards", () => {
  for (const text of [
    "Draft (hidden)",
    "Live (shown after Publish)",
    "image/svg+xml",
    "Image or diagram: Add image, paste or drop (PNG, JPEG, WebP, SVG). Video: a YouTube link on its own line. ## for a heading.",
    "Unpublished changes: press Publish to update the site.",
    "The first 4 appear on the landing; all appear on Consolidations.",
    "Discard unsaved changes?",
    "This post has unsaved changes. They will NOT be published. Publish anyway?",
    "beforeunload",
  ]) {
    assert.ok(html.includes(text), text);
  }
});
