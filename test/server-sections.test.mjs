import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createAdminServer } from "../app/admin/server.mjs";

const SECRET = "test-secret";
const PAGE = "<!doctype html><title>admin</title>";
const SECTIONS = [{ id: "a", name: "A" }];
const POSTS = [{ id: 1, title: "first", sectionId: "a" }];
const LOCKED_BODY = { error: "publish running: save is locked" };

let server;
let port;
let storeCalls;
let sectionsList;
let postsList;
let nextError;
let store;
let publish;
let publishEntered;
let publishGate;
let publishEntries;

// Minimal request helper. fetch cannot set Host/Origin, so use node:http.
function call({ method = "GET", path = "/", headers = {}, body } = {}) {
  const allHeaders = { host: `127.0.0.1:${port}`, ...headers };
  if (body !== undefined) {
    allHeaders["content-length"] = Buffer.byteLength(body);
  }
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method, path, headers: allHeaders },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          text += chunk;
        });
        res.on("end", () => {
          resolve({ status: res.statusCode, headers: res.headers, text });
        });
      },
    );
    req.on("error", reject);
    if (body !== undefined) req.end(body);
    else req.end();
  });
}

const good = (extra = {}) => ({
  "x-lj-secret": SECRET,
  origin: `http://127.0.0.1:${port}`,
  ...extra,
});

const jsonHeaders = (extra = {}) =>
  good({ "content-type": "application/json", ...extra });

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// Throws the queued error once, for the next mutating store call.
function maybeThrow() {
  if (nextError) {
    const err = nextError;
    nextError = undefined;
    throw err;
  }
}

function validationError(message) {
  const err = new Error(message);
  err.name = "ValidationError";
  return err;
}

const startPublish = () =>
  call({ method: "POST", path: "/api/publish", headers: good() });

before(async () => {
  store = {
    async listSections() {
      storeCalls.push(["listSections"]);
      return sectionsList;
    },
    async saveSection(input) {
      storeCalls.push(["saveSection", input]);
      maybeThrow();
      return { id: "new", ...input };
    },
    async setCategoryOrder(ids) {
      storeCalls.push(["setCategoryOrder", ids]);
      maybeThrow();
      return ids.map((id) => ({ id }));
    },
    async deleteSection(id) {
      storeCalls.push(["deleteSection", id]);
      maybeThrow();
    },
    async listPosts() {
      storeCalls.push(["listPosts"]);
      return postsList;
    },
    async getPost(id) {
      storeCalls.push(["getPost", id]);
      return postsList.find((p) => p.id === id) ?? null;
    },
    async savePost(input) {
      storeCalls.push(["savePost", input]);
      return { id: 2, ...input };
    },
    async deletePost(id) {
      storeCalls.push(["deletePost", id]);
      maybeThrow();
    },
  };
  // Fake publish: records each entry and waits for the test to settle it.
  publish = async () => {
    publishEntries += 1;
    publishEntered.resolve();
    return publishGate.promise;
  };
  server = createAdminServer({ store, publish, secret: SECRET, pageHtml: PAGE });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.address().port;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  storeCalls = [];
  sectionsList = SECTIONS;
  postsList = POSTS;
  nextError = undefined;
  publishEntries = 0;
  publishEntered = deferred();
  publishGate = deferred();
});

afterEach(() => {
  // Settle a publish left pending by a failed assertion so server.close can finish.
  publishGate.resolve({ files: 0 });
});

test("GET /api/sections returns the store's sections", async () => {
  const res = await call({ path: "/api/sections", headers: good() });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), SECTIONS);
  assert.equal(res.headers["content-type"], "application/json; charset=utf-8");
  assert.deepEqual(storeCalls, [["listSections"]]);
});

test("POST /api/sections saves the parsed body and returns the saved section", async () => {
  const res = await call({
    method: "POST",
    path: "/api/sections",
    headers: jsonHeaders(),
    body: JSON.stringify({ name: "Tips" }),
  });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), { id: "new", name: "Tips" });
  assert.deepEqual(storeCalls, [["saveSection", { name: "Tips" }]]);
});

test("POST /api/sections with a non-JSON content-type is 415 and invalid JSON is 400", async () => {
  const wrongType = await call({
    method: "POST",
    path: "/api/sections",
    headers: good({ "content-type": "text/plain" }),
    body: JSON.stringify({ name: "x" }),
  });
  assert.equal(wrongType.status, 415);

  const badJson = await call({
    method: "POST",
    path: "/api/sections",
    headers: jsonHeaders(),
    body: "{not json",
  });
  assert.equal(badJson.status, 400);
  assert.deepEqual(JSON.parse(badJson.text), { error: "invalid json" });
  assert.deepEqual(storeCalls, []);
});

test("POST /api/sections/order passes the ids to setCategoryOrder and returns its list", async () => {
  const res = await call({
    method: "POST",
    path: "/api/sections/order",
    headers: jsonHeaders(),
    body: JSON.stringify({ ids: ["b", "a"] }),
  });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), [{ id: "b" }, { id: "a" }]);
  assert.deepEqual(storeCalls, [["setCategoryOrder", ["b", "a"]]]);
});

test("POST /api/sections/order without an ids array is 400 and never reaches the store", async () => {
  for (const body of ["{}", '{"ids":"a"}', "null"]) {
    const res = await call({
      method: "POST",
      path: "/api/sections/order",
      headers: jsonHeaders(),
      body,
    });
    assert.equal(res.status, 400, body);
    assert.deepEqual(JSON.parse(res.text), { error: "ids required" }, body);
  }
  assert.deepEqual(storeCalls, []);
});

test("DELETE /api/sections/<id> deletes that section and returns ok with its id", async () => {
  const res = await call({ method: "DELETE", path: "/api/sections/5", headers: good() });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), { ok: true, id: 5 });
  assert.deepEqual(storeCalls, [["deleteSection", 5]]);
});

test("DELETE /api/sections/a with a non-numeric id is 404 and never reaches the store", async () => {
  const res = await call({ method: "DELETE", path: "/api/sections/a", headers: good() });
  assert.equal(res.status, 404);
  assert.deepEqual(JSON.parse(res.text), { error: "not found" });
  assert.deepEqual(storeCalls, []);
});

test("DELETE /api/posts/<n> deletes that post with a numeric id", async () => {
  const res = await call({ method: "DELETE", path: "/api/posts/1", headers: good() });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), { ok: true, id: 1 });
  assert.deepEqual(storeCalls, [["deletePost", 1]]);
});

test("DELETE /api/posts with a non-numeric id is 404 and never reaches the store", async () => {
  const res = await call({ method: "DELETE", path: "/api/posts/abc", headers: good() });
  assert.equal(res.status, 404);
  assert.deepEqual(storeCalls, []);
});

test("store ValidationError on a delete becomes 400 and a generic Error becomes 500", async () => {
  nextError = validationError("section is not empty");
  const validation = await call({ method: "DELETE", path: "/api/sections/5", headers: good() });
  assert.equal(validation.status, 400);
  assert.deepEqual(JSON.parse(validation.text), { error: "section is not empty" });

  nextError = new Error("disk on fire");
  const generic = await call({ method: "DELETE", path: "/api/posts/1", headers: good() });
  assert.equal(generic.status, 500);
  assert.deepEqual(JSON.parse(generic.text), { error: "disk on fire" });
});

test("store ValidationError on a section save becomes 400 with its message", async () => {
  nextError = validationError("name is required");
  const res = await call({
    method: "POST",
    path: "/api/sections",
    headers: jsonHeaders(),
    body: JSON.stringify({}),
  });
  assert.equal(res.status, 400);
  assert.deepEqual(JSON.parse(res.text), { error: "name is required" });
});

test("GET /api/orphans returns only posts whose sectionId is in none of the sections", async () => {
  sectionsList = [
    { id: "a", name: "A" },
    { id: "b", name: "B" },
  ];
  postsList = [
    { id: 1, sectionId: "a" },
    { id: 2, sectionId: "gone" },
    { id: 3, sectionId: "b" },
    { id: 4, sectionId: "also-gone" },
  ];
  const res = await call({ path: "/api/orphans", headers: good() });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), [
    { id: 2, sectionId: "gone" },
    { id: 4, sectionId: "also-gone" },
  ]);
  assert.deepEqual(storeCalls, [["listSections"], ["listPosts"]]);
});

test("DELETE on a section or post route with a foreign Origin is 403 and never reaches the store", async () => {
  const sectionRes = await call({
    method: "DELETE",
    path: "/api/sections/5",
    headers: good({ origin: "http://evil.com" }),
  });
  assert.equal(sectionRes.status, 403);

  const postRes = await call({
    method: "DELETE",
    path: "/api/posts/1",
    headers: good({ origin: "http://evil.com" }),
  });
  assert.equal(postRes.status, 403);
  assert.deepEqual(storeCalls, []);
});

test("POST /api/sections without the secret is 403 and never saves", async () => {
  const res = await call({
    method: "POST",
    path: "/api/sections",
    headers: { host: `127.0.0.1:${port}`, origin: `http://127.0.0.1:${port}`, "content-type": "application/json" },
    body: JSON.stringify({ name: "x" }),
  });
  assert.equal(res.status, 403);
  assert.deepEqual(JSON.parse(res.text), { error: "bad secret" });
  assert.deepEqual(storeCalls, []);
});

test("while Publish runs, all four mutations are 409 and never reach the store", async () => {
  const first = startPublish();
  await publishEntered.promise;

  const requests = [
    {
      method: "POST",
      path: "/api/sections",
      headers: jsonHeaders(),
      body: JSON.stringify({ name: "x" }),
    },
    {
      method: "POST",
      path: "/api/sections/order",
      headers: jsonHeaders(),
      body: JSON.stringify({ ids: ["a"] }),
    },
    { method: "DELETE", path: "/api/sections/5", headers: good() },
    { method: "DELETE", path: "/api/posts/1", headers: good() },
  ];
  for (const request of requests) {
    const res = await call(request);
    assert.equal(res.status, 409, `${request.method} ${request.path}`);
    assert.deepEqual(JSON.parse(res.text), LOCKED_BODY, `${request.method} ${request.path}`);
  }
  assert.deepEqual(storeCalls, []);

  publishGate.resolve({ files: 3 });
  const done = await first;
  assert.equal(done.status, 200);
  assert.equal(publishEntries, 1);

  const afterPublish = await call({ method: "DELETE", path: "/api/posts/1", headers: good() });
  assert.equal(afterPublish.status, 200);
  assert.deepEqual(storeCalls, [["deletePost", 1]]);
});

test("wrong methods on known paths are 405 and never reach the store", async () => {
  const sectionOrder = await call({ path: "/api/sections/order", headers: good() });
  assert.equal(sectionOrder.status, 405);
  assert.deepEqual(JSON.parse(sectionOrder.text), { error: "method not allowed" });

  const orphans = await call({ method: "POST", path: "/api/orphans", headers: jsonHeaders(), body: "{}" });
  assert.equal(orphans.status, 405);
  assert.deepEqual(JSON.parse(orphans.text), { error: "method not allowed" });
  assert.deepEqual(storeCalls, []);
});

test("POST /api/sections refuses a name too long for the landing before the store", async () => {
  const body = JSON.stringify({ name: "W".repeat(40) });
  const res = await call({ method: "POST", path: "/api/sections", headers: jsonHeaders(), body });
  assert.equal(res.status, 400);
  assert.match(JSON.parse(res.text).error, /^Name is too long for the landing \(max about \d+ characters/);
  assert.deepEqual(storeCalls, []);
  const rename = JSON.stringify({ id: 3, name: "W".repeat(40) });
  assert.equal((await call({ method: "POST", path: "/api/sections", headers: jsonHeaders(), body: rename })).status, 400);
  assert.deepEqual(storeCalls, []);
});

test("POST /api/sections accepts the designed names", async () => {
  for (const name of ["Learning to learn", "Returns on time investment", "Systems & Processes"]) {
    const body = JSON.stringify({ name });
    const res = await call({ method: "POST", path: "/api/sections", headers: jsonHeaders(), body });
    assert.equal(res.status, 200, name);
  }
});
