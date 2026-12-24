import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createAdminServer } from "../app/admin/server.mjs";

const SECRET = "test-secret";
const PAGE = "<!doctype html><title>admin</title><p id=\"unpublished\" hidden></p><script></script><!--preview-assets-->";
const POSTS = [{ id: 1, title: "first" }];

let server;
let port;
let storeCalls;
let publishCalls;
let saveError;
let store;
let publish;

// Minimal request helper. fetch cannot set Host/Origin, so use node:http.
function call({ method = "GET", path = "/", headers = {}, body } = {}) {
  const payload = body === undefined ? undefined : body;
  const allHeaders = { host: `127.0.0.1:${port}`, ...headers };
  if (payload !== undefined) {
    allHeaders["content-length"] = Buffer.byteLength(payload);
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
    if (payload !== undefined) req.end(payload);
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

before(async () => {
  store = {
    async uploadImage(bytes) {
      storeCalls.push(["uploadImage", bytes]);
      return { url: "image" };
    },
    async listPosts() {
      storeCalls.push(["listPosts"]);
      return POSTS;
    },
    async getPost(id) {
      storeCalls.push(["getPost", id]);
      return POSTS.find((p) => p.id === id) ?? null;
    },
    async savePost(input) {
      storeCalls.push(["savePost", input]);
      if (saveError) {
        const err = saveError;
        saveError = undefined;
        throw err;
      }
      return { id: 2, ...input };
    },
  };
  publish = async () => {
    publishCalls.push(true);
    return { files: 3 };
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
  publishCalls = [];
  saveError = undefined;
});

test("GET /?k=secret serves the page with the CSP header", async () => {
  const res = await call({ path: `/?k=${SECRET}`, headers: { host: `127.0.0.1:${port}` } });
  assert.equal(res.status, 200);
  assert.ok(res.text.startsWith("<!doctype html><title>admin</title>"));
  const csp = res.headers["content-security-policy"];
  const nonce = /script-src 'nonce-([^']+)'/.exec(csp)[1];
  assert.equal(res.text.split(`<script nonce="${nonce}">`).length, 3);
  assert.doesNotMatch(csp, /script-src 'unsafe-inline'/);
  assert.match(res.headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.equal(res.headers["cache-control"], "no-store");
});

test("GET / without k is rejected and never touches the store", async () => {
  const res = await call({ path: "/" });
  assert.equal(res.status, 403);
  assert.deepEqual(storeCalls, []);
});

test("GET / with a wrong k is rejected and never touches the store", async () => {
  const res = await call({ path: "/?k=wrong" });
  assert.equal(res.status, 403);
  assert.deepEqual(storeCalls, []);
});

test("GET /api/posts with the secret header returns the posts", async () => {
  const res = await call({ path: "/api/posts", headers: good() });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), POSTS);
  assert.equal(res.headers["content-type"], "application/json; charset=utf-8");
  assert.deepEqual(storeCalls, [["listPosts"]]);
});

test("GET /api/posts without the secret header is rejected", async () => {
  const res = await call({ path: "/api/posts", headers: { host: `127.0.0.1:${port}` } });
  assert.equal(res.status, 403);
  assert.deepEqual(JSON.parse(res.text), { error: "bad secret" });
  assert.deepEqual(storeCalls, []);
});

test("foreign Host is rejected even with the correct secret", async () => {
  for (const host of ["evil.com", `localhost:${port}`]) {
    const res = await call({ path: "/api/posts", headers: good({ host }) });
    assert.equal(res.status, 403, host);
  }
  assert.deepEqual(storeCalls, []);
});

test("POST without Origin is rejected and writes nothing", async () => {
  const headers = { "x-lj-secret": SECRET, "content-type": "application/json" };
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers,
    body: JSON.stringify({ title: "x" }),
  });
  assert.equal(res.status, 403);
  assert.deepEqual(storeCalls, []);
});

test("POST with a foreign Origin is rejected and writes nothing", async () => {
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders({ origin: "http://evil.com" }),
    body: JSON.stringify({ title: "x" }),
  });
  assert.equal(res.status, 403);
  assert.deepEqual(storeCalls, []);
});

test("POST with the local Origin and JSON body saves the parsed object", async () => {
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders(),
    body: JSON.stringify({ title: "hello" }),
  });
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(res.text).title, "hello");
  assert.deepEqual(storeCalls, [["savePost", { title: "hello" }]]);
});

test("POST with a non-JSON content-type is 415", async () => {
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: good({ "content-type": "text/plain" }),
    body: JSON.stringify({ title: "x" }),
  });
  assert.equal(res.status, 415);
  assert.deepEqual(storeCalls, []);
});

test("POST with invalid JSON is 400", async () => {
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders(),
    body: "{not json",
  });
  assert.equal(res.status, 400);
  assert.deepEqual(JSON.parse(res.text), { error: "invalid json" });
  assert.deepEqual(storeCalls, []);
});

test("store ValidationError becomes 400 with its message", async () => {
  const err = new Error("title is required");
  err.name = "ValidationError";
  saveError = err;
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders(),
    body: JSON.stringify({}),
  });
  assert.equal(res.status, 400);
  assert.deepEqual(JSON.parse(res.text), { error: "title is required" });
});

test("store generic Error becomes 500", async () => {
  saveError = new Error("disk on fire");
  const res = await call({
    method: "POST",
    path: "/api/posts",
    headers: jsonHeaders(),
    body: JSON.stringify({ title: "x" }),
  });
  assert.equal(res.status, 500);
  assert.deepEqual(JSON.parse(res.text), { error: "disk on fire" });
});

test("POST /api/publish with good headers returns ok and the file count", async () => {
  const res = await call({
    method: "POST",
    path: "/api/publish",
    headers: good(),
  });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.text), { ok: true, files: 3 });
  assert.equal(publishCalls.length, 1);
});

test("POST /api/publish with a bad Origin is 403 and never publishes", async () => {
  const res = await call({
    method: "POST",
    path: "/api/publish",
    headers: good({ origin: "http://evil.com" }),
  });
  assert.equal(res.status, 403);
  assert.equal(publishCalls.length, 0);
});

test("unknown path with good headers is 404", async () => {
  const res = await call({ path: "/nope", headers: good() });
  assert.equal(res.status, 404);
  assert.deepEqual(JSON.parse(res.text), { error: "not found" });
});

test("DELETE /api/posts with good headers is 405", async () => {
  const res = await call({
    method: "DELETE",
    path: "/api/posts",
    headers: good(),
  });
  assert.equal(res.status, 405);
  assert.deepEqual(storeCalls, []);
});

test("preview renders Markdown locally without saving or publishing", async () => {
  const request = { method: "POST", path: "/api/preview", body: JSON.stringify({ body: "## Preview\n\n<script>x</script>" }) };
  assert.equal((await call(request)).status, 403);
  const res = await call({ ...request, headers: jsonHeaders() });
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(res.text).html, "<h2>Preview</h2>\n<p>&lt;script&gt;x&lt;/script&gt;</p>");
  assert.equal(res.headers["cache-control"], "no-store");
  assert.deepEqual(storeCalls, []);
  assert.deepEqual(publishCalls, []);
});

test("upload authenticates first, rejects unsupported types and preserves binary bytes", async () => {
  const request = { method: "POST", path: "/api/images", body: Buffer.from([0, 0xff, 0x80, 0]) };
  const headers = good({ "content-type": "image/png" });
  assert.equal((await call({ ...request, headers: { ...headers, "x-lj-secret": "wrong" } })).status, 403);
  assert.equal((await call({ ...request, headers: { ...headers, origin: "https://example.com" } })).status, 403);
  assert.equal((await call({ ...request, headers: jsonHeaders() })).status, 415);
  assert.equal((await call({ ...request, method: "GET", headers })).status, 405);
  assert.deepEqual(storeCalls, []);
  const res = await call({ ...request, headers });
  assert.equal(res.status, 200);
  assert.deepEqual(storeCalls, [["uploadImage", request.body]]);
});

test("upload accepts SVG and names the allowed types otherwise", async () => {
  const body = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>');
  const ok = await call({ method: "POST", path: "/api/images", headers: good({ "content-type": "image/svg+xml" }), body });
  assert.equal(ok.status, 200);
  assert.deepEqual(storeCalls, [["uploadImage", body]]);
  const bad = await call({ method: "POST", path: "/api/images", headers: good({ "content-type": "image/gif" }), body });
  assert.equal(bad.status, 415);
  assert.equal(JSON.parse(bad.text).error, "Choose a PNG, JPEG, WebP or SVG image.");
});

test("reload remembers successful edits until Publish succeeds", async () => {
  const page = async () => (await call({ path: `/?k=${SECRET}` })).text;
  const post = (path) => call({ method: "POST", path, headers: jsonHeaders(), body: "{}" });
  await post("/api/publish");
  saveError = new Error("offline");
  assert.equal((await post("/api/posts")).status, 500);
  assert.match(await page(), /id="unpublished" hidden/);
  assert.equal((await post("/api/posts")).status, 200);
  assert.match(await page(), /id="unpublished">/);
  await post("/api/publish");
  assert.match(await page(), /id="unpublished" hidden/);
});
