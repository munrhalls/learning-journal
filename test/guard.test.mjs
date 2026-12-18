import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRequest } from "../app/admin/guard.mjs";

const PORT = 4000;
const SECRET = "s3cret-value";
const expected = { port: PORT, secret: SECRET };
const HOST = "127.0.0.1:4000";
const ORIGIN = "http://127.0.0.1:4000";

const reject = (reason) => ({ ok: false, status: 403, reason });

test("accepts a good GET without origin", () => {
  assert.deepEqual(
    checkRequest({ method: "GET", host: HOST, origin: undefined, secret: SECRET }, expected),
    { ok: true },
  );
});

test("accepts a good POST with the right origin", () => {
  assert.deepEqual(
    checkRequest({ method: "POST", host: HOST, origin: ORIGIN, secret: SECRET }, expected),
    { ok: true },
  );
});

test("accepts a GET with the right origin", () => {
  assert.deepEqual(
    checkRequest({ method: "GET", host: HOST, origin: ORIGIN, secret: SECRET }, expected),
    { ok: true },
  );
});

test("accepts a HEAD without origin", () => {
  assert.deepEqual(
    checkRequest({ method: "HEAD", host: HOST, origin: undefined, secret: SECRET }, expected),
    { ok: true },
  );
});

for (const host of [
  "localhost:4000",
  "evil.com",
  "127.0.0.1",
  undefined,
  "127.0.0.1:4000.evil.com",
  "127.0.0.1:4001",
]) {
  test(`rejects host ${JSON.stringify(host)}`, () => {
    assert.deepEqual(
      checkRequest({ method: "GET", host, origin: undefined, secret: SECRET }, expected),
      reject("bad host"),
    );
  });
}

test("rejects a POST without origin", () => {
  assert.deepEqual(
    checkRequest({ method: "POST", host: HOST, origin: undefined, secret: SECRET }, expected),
    reject("bad origin"),
  );
});

test("rejects a POST with a foreign origin", () => {
  assert.deepEqual(
    checkRequest({ method: "POST", host: HOST, origin: "http://evil.com", secret: SECRET }, expected),
    reject("bad origin"),
  );
});

test("rejects a POST with a localhost origin", () => {
  assert.deepEqual(
    checkRequest({ method: "POST", host: HOST, origin: "http://localhost:4000", secret: SECRET }, expected),
    reject("bad origin"),
  );
});

test("rejects a GET with a foreign origin", () => {
  assert.deepEqual(
    checkRequest({ method: "GET", host: HOST, origin: "http://evil.com", secret: SECRET }, expected),
    reject("bad origin"),
  );
});

for (const secret of [undefined, "", "wrong", "s3cret-valuX", "s3cret-value-longer"]) {
  test(`rejects secret ${JSON.stringify(secret)}`, () => {
    assert.deepEqual(
      checkRequest({ method: "GET", host: HOST, origin: undefined, secret }, expected),
      reject("bad secret"),
    );
  });
}

test("bad host wins over bad secret", () => {
  assert.deepEqual(
    checkRequest({ method: "GET", host: "evil.com", origin: undefined, secret: "wrong" }, expected),
    reject("bad host"),
  );
});
