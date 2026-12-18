import { test } from "node:test";
import assert from "node:assert/strict";
import { isOrphan, isPublishable } from "../app/store/predicates.mjs";

const sections = [{ id: 1, name: "Notes", kind: "category", ord: 1, key: null }];

const post = (overrides = {}) => ({
  id: 10,
  slug: "a-post",
  title: "A post",
  date: "2026-12-01",
  sectionId: 1,
  status: "live",
  body: "",
  ...overrides,
});

test("isOrphan is false when a section has the post's sectionId", () => {
  assert.equal(isOrphan(post(), sections), false);
});

test("isOrphan is true when no section has the post's sectionId", () => {
  assert.equal(isOrphan(post({ sectionId: 99 }), sections), true);
});

test("isOrphan is true for an empty sections array", () => {
  assert.equal(isOrphan(post(), []), true);
});

test("isPublishable: live post in a section is publishable", () => {
  assert.equal(isPublishable(post({ status: "live" }), sections), true);
});

test("isPublishable: draft post in a section is not publishable", () => {
  assert.equal(isPublishable(post({ status: "draft" }), sections), false);
});

test("isPublishable: live orphan is not publishable", () => {
  assert.equal(isPublishable(post({ status: "live", sectionId: 99 }), sections), false);
});

test("isPublishable: draft orphan is not publishable", () => {
  assert.equal(isPublishable(post({ status: "draft", sectionId: 99 }), sections), false);
});

test("isPublishable: unknown status is not publishable", () => {
  assert.equal(isPublishable(post({ status: "weird" }), sections), false);
});
