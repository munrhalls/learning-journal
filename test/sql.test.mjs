import { test } from "node:test";
import assert from "node:assert/strict";
import { lit } from "../app/store/sql.mjs";

test("lit encodes non-empty strings as hex blobs cast to text", () => {
  assert.equal(lit("hi"), "CAST(X'6869' AS TEXT)");
});

test("lit encodes the empty string as an empty literal", () => {
  assert.equal(lit(""), "''");
});

test("lit leaves quotes and SQL metacharacters inside the hex payload", () => {
  const hostile = "it's \"quoted\"; DROP TABLE posts;--";
  assert.match(lit(hostile), /^CAST\(X'[0-9a-f]+' AS TEXT\)$/);
});

test("lit encodes non-ASCII text as lowercase UTF-8 hex", () => {
  assert.equal(lit("ł"), "CAST(X'c582' AS TEXT)");
});

test("lit renders safe integers as plain numbers", () => {
  assert.equal(lit(42), "42");
  assert.equal(lit(-7), "-7");
  assert.equal(lit(0), "0");
});

test("lit renders null as NULL", () => {
  assert.equal(lit(null), "NULL");
});

test("lit rejects values it cannot encode safely", () => {
  assert.throws(() => lit(1.5), TypeError);
  assert.throws(() => lit(NaN), TypeError);
  assert.throws(() => lit(Number.MAX_SAFE_INTEGER + 1), TypeError);
  assert.throws(() => lit(undefined), TypeError);
  assert.throws(() => lit({}), TypeError);
  assert.throws(() => lit(true), TypeError);
});
