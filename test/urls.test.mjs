import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sectionHref,
  sectionPath,
  postHref,
  CONSOLIDATIONS_HREF,
  CONSOLIDATIONS_PATH,
} from "../app/store/urls.mjs";

test("category sections link to /c/<id> and write to c/<id>.html", () => {
  const section = { id: 5, kind: "category", key: "notes" };
  assert.equal(sectionHref(section), "/c/5");
  assert.equal(sectionPath(section), "c/5.html");
});

test("a category id is used as given, not reformatted", () => {
  assert.equal(sectionHref({ id: 7, kind: "category", key: "x" }), "/c/7");
  assert.equal(sectionHref({ id: "12", kind: "category", key: "x" }), "/c/12");
});

test("page sections link to /<key> and write to <key>.html", () => {
  const section = { id: 1, kind: "page", key: "journal" };
  assert.equal(sectionHref(section), "/journal");
  assert.equal(sectionPath(section), "journal.html");
});

test("a multi-segment page key is accepted", () => {
  const section = { id: 3, kind: "page", key: "my-page-2" };
  assert.equal(sectionHref(section), "/my-page-2");
  assert.equal(sectionPath(section), "my-page-2.html");
});

test("postHref links to /p/<slug>", () => {
  assert.equal(postHref({ id: 1, slug: "hello-world" }), "/p/hello-world");
});

test("an invalid page key throws from both helpers", () => {
  for (const key of ["../x", "A b", ""]) {
    const section = { id: 1, kind: "page", key };
    assert.throws(() => sectionHref(section), Error);
    assert.throws(() => sectionPath(section), Error);
  }
});

test("an unknown section kind throws", () => {
  const section = { id: 1, kind: "tag", key: "x" };
  assert.throws(() => sectionHref(section), Error);
  assert.throws(() => sectionPath(section), Error);
});

test("consolidations href and path are fixed", () => {
  assert.equal(CONSOLIDATIONS_HREF, "/consolidations");
  assert.equal(CONSOLIDATIONS_PATH, "consolidations.html");
});
