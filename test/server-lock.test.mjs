import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createAdminServer } from "../app/admin/server.mjs";

const SECRET = "test-secret";
const PAGE = "<!doctype html><title>admin</title>";

let server;
let port;
let storeCalls;
let store;
let publish;
let publishEntries;
let publishEntered;
let publishGate;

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

const savePost = (title) =>
  call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders(),
    body: JSON.stringify({ title }),
  });

const startPublish = () =>
  call({ method: "POST", path: "/api/publish", headers: good() });

before(async () => {
  store = {
    async listPosts() {
      storeCalls.push(["listPosts"]);
      return [];
    },
    async getPost(id) {
      storeCalls.push(["getPost", id]);
      return null;
    },
    async savePost(input) {
      storeCalls.push(["savePost", input]);
      return { id: 2, ...input };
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
  publishEntries = 0;
  publishEntered = deferred();
  publishGate = deferred();
});

afterEach(() => {
  // Settle a publish left pending by a failed assertion so server.close can finish.
  publishGate.resolve({ files: 0 });
});

test("Save is 409 while Publish runs, a second Publish is 409, Save works after Publish ends", async () => {
  const first = startPublish();
  await publishEntered.promise;

  const locked = await savePost("during");
  assert.equal(locked.status, 409);
  assert.deepEqual(JSON.parse(locked.text), { error: "publish running: save is locked" });
  assert.deepEqual(storeCalls, []);

  const second = await startPublish();
  assert.equal(second.status, 409);
  assert.deepEqual(JSON.parse(second.text), { error: "publish already running" });
  assert.equal(publishEntries, 1);

  publishGate.resolve({ files: 3 });
  const done = await first;
  assert.equal(done.status, 200);
  assert.deepEqual(JSON.parse(done.text), { ok: true, files: 3 });

  const saved = await savePost("after");
  assert.equal(saved.status, 200);
  assert.deepEqual(storeCalls, [["savePost", { title: "after" }]]);
});

test("when Publish fails it answers 500 and Save works again", async () => {
  const first = startPublish();
  await publishEntered.promise;

  publishGate.reject(new Error("deploy failed"));
  const failed = await first;
  assert.equal(failed.status, 500);
  assert.deepEqual(JSON.parse(failed.text), { error: "deploy failed" });

  const saved = await savePost("after failure");
  assert.equal(saved.status, 200);
  assert.deepEqual(storeCalls, [["savePost", { title: "after failure" }]]);
});

test("publishing also locks uploads", async () => {
  const publishing = startPublish();
  await publishEntered.promise;
  const result = await call({ method: "POST", path: "/api/images", headers: good() });
  publishGate.resolve({ files: 1 });
  await publishing;
  assert.equal(result.status, 409);
});
