import http from "node:http";
import { checkRequest } from "./guard.mjs";

const MAX_BODY_BYTES = 200000;

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const PAGE_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy":
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
    "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

class BodyTooLarge extends Error {}

// Localhost admin HTTP server. Returns an UNSTARTED http.Server.
// Every request passes checkRequest (Host, Origin, secret) before any route runs.
export function createAdminServer({ store, publish, secret, pageHtml }) {
  // Save/Publish lock: while a Publish runs, Save and a second Publish get 409.
  const lock = { publishing: false };
  return http.createServer(async (req, res) => {
    try {
      await handle(req, res, { store, publish, secret, pageHtml, lock });
    } catch (err) {
      if (res.headersSent) {
        res.end();
      } else {
        sendJson(res, 500, { error: err.message });
      }
    }
  });
}

async function handle(req, res, { store, publish, secret, pageHtml, lock }) {
  const url = new URL(req.url, "http://x");
  const path = url.pathname;
  const isPage = path === "/" && req.method === "GET";

  const guard = checkRequest(
    {
      method: req.method,
      host: req.headers.host,
      origin: req.headers.origin,
      secret: isPage ? url.searchParams.get("k") : req.headers["x-lj-secret"],
    },
    { port: req.socket.localPort, secret },
  );
  if (!guard.ok) {
    sendJson(res, guard.status, { error: guard.reason });
    return;
  }

  if (path === "/") {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method not allowed" });
    res.writeHead(200, PAGE_HEADERS);
    res.end(pageHtml);
    return;
  }

  if (path === "/api/posts") {
    if (req.method === "GET") return sendJson(res, 200, await store.listPosts());
    if (req.method === "POST") {
      if (lock.publishing) {
        return sendJson(res, 409, { error: "publish running: save is locked" });
      }
      return createPost(req, res, store);
    }
    return sendJson(res, 405, { error: "method not allowed" });
  }

  const match = /^\/api\/posts\/(\d+)$/.exec(path);
  if (match) {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method not allowed" });
    const post = await store.getPost(Number(match[1]));
    if (!post) return sendJson(res, 404, { error: "not found" });
    return sendJson(res, 200, post);
  }

  if (path === "/api/publish") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (lock.publishing) return sendJson(res, 409, { error: "publish already running" });
    lock.publishing = true;
    try {
      const result = await publish();
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    } finally {
      lock.publishing = false;
    }
  }

  return sendJson(res, 404, { error: "not found" });
}

async function createPost(req, res, store) {
  const contentType = req.headers["content-type"] ?? "";
  if (!contentType.startsWith("application/json")) {
    return sendJson(res, 415, { error: "content-type must be application/json" });
  }

  let raw;
  try {
    raw = await readBody(req, MAX_BODY_BYTES);
  } catch (err) {
    if (err instanceof BodyTooLarge) {
      res.setHeader("connection", "close");
      return sendJson(res, 413, { error: "payload too large" });
    }
    throw err;
  }

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return sendJson(res, 400, { error: "invalid json" });
  }

  try {
    const post = await store.savePost(input);
    return sendJson(res, 200, post);
  } catch (err) {
    if (err.name === "ValidationError") return sendJson(res, 400, { error: err.message });
    return sendJson(res, 500, { error: err.message });
  }
}

// Collects the body up to `limit` bytes. Past the limit, stops reading and rejects.
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        req.pause();
        reject(new BodyTooLarge("body too large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res, status, body) {
  res.writeHead(status, JSON_HEADERS);
  res.end(JSON.stringify(body));
}
