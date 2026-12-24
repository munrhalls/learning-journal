import http from "node:http";
import { randomBytes } from "node:crypto";
import { checkRequest } from "./guard.mjs";
import { isOrphan } from "../store/predicates.mjs";
import { renderBody, VIDEO_SCRIPT } from "../templates/body.mjs";
import { BODY_CSS } from "../templates/layout.mjs";
import { MEDIA_ORIGIN } from "../store/media.mjs";
import { categoryNameProblem } from "../templates/landing-art.mjs";

const MAX_BODY_BYTES = 200000;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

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
    "default-src 'none'; script-src 'nonce-NONCE'; style-src 'unsafe-inline'; " +
    `img-src ${MEDIA_ORIGIN} https://i.ytimg.com; frame-src https://www.youtube-nocookie.com; ` +
    "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const LOCKED = { error: "publish running: save is locked" };

class BodyTooLarge extends Error {}

// Localhost admin HTTP server. Returns an UNSTARTED http.Server.
// Every request passes checkRequest (Host, Origin, secret) before any route runs.
export function createAdminServer({ store, publish, secret, pageHtml, nameProblem = categoryNameProblem }) {
  pageHtml = pageHtml.replace("<!--preview-assets-->", `<style>${BODY_CSS}</style>${VIDEO_SCRIPT}`);
  // Save/Publish lock: while a Publish runs, Save and a second Publish get 409.
  const lock = { publishing: false, unpublished: false };
  return http.createServer(async (req, res) => {
    try {
      await handle(req, res, { store, publish, secret, pageHtml, lock, nameProblem });
    } catch (err) {
      if (res.headersSent) {
        res.end();
      } else {
        sendJson(res, 500, { error: err.message });
      }
    }
  });
}

async function handle(req, res, { store, publish, secret, pageHtml, lock, nameProblem }) {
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
    const nonce = randomBytes(18).toString("base64");
    res.writeHead(200, {
      ...PAGE_HEADERS,
      "content-security-policy": PAGE_HEADERS["content-security-policy"].replace("NONCE", nonce),
    });
    if (lock.unpublished) pageHtml = pageHtml.replace('id="unpublished" hidden', 'id="unpublished"');
    res.end(pageHtml.replaceAll("<script>", `<script nonce="${nonce}">`));
    return;
  }

  // Remember successful content changes across reloads for this admin launch.
  if (req.method !== "GET" && /^\/api\/(posts|sections)(?:\/|$)/.test(path)) {
    res.once("finish", () => {
      if (res.statusCode === 200) lock.unpublished = true;
    });
  }

  if (path === "/api/preview") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    const data = await readJson(req, res);
    if (!data) return;
    if (typeof data.value?.body !== "string") return sendJson(res, 400, { error: "body required" });
    return sendJson(res, 200, { html: renderBody(data.value.body) });
  }

  if (path === "/api/images") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (lock.publishing) return sendJson(res, 409, LOCKED);
    if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(req.headers["content-type"])) {
      return sendJson(res, 415, { error: "Choose a PNG, JPEG, WebP or SVG image." });
    }
    const bytes = await readBytes(req, res, MAX_IMAGE_BYTES);
    if (!bytes) return;
    return respondFromStore(res, () => store.uploadImage(bytes));
  }

  if (path === "/api/posts") {
    if (req.method === "GET") return sendJson(res, 200, await store.listPosts());
    if (req.method === "POST") {
      if (lock.publishing) return sendJson(res, 409, LOCKED);
      return createPost(req, res, store);
    }
    return sendJson(res, 405, { error: "method not allowed" });
  }

  const match = /^\/api\/posts\/(\d+)$/.exec(path);
  if (match) {
    const id = Number(match[1]);
    if (req.method === "DELETE") {
      if (lock.publishing) return sendJson(res, 409, LOCKED);
      return respondFromStore(res, async () => {
        await store.deletePost(id);
        return { ok: true, id };
      });
    }
    if (req.method !== "GET") return sendJson(res, 405, { error: "method not allowed" });
    const post = await store.getPost(id);
    if (!post) return sendJson(res, 404, { error: "not found" });
    return sendJson(res, 200, post);
  }

  if (path === "/api/sections") {
    if (req.method === "GET") return sendJson(res, 200, await store.listSections());
    if (req.method === "POST") {
      if (lock.publishing) return sendJson(res, 409, LOCKED);
      return saveSection(req, res, store, nameProblem);
    }
    return sendJson(res, 405, { error: "method not allowed" });
  }

  // Must come before the section-id route below, which would also match "order".
  if (path === "/api/sections/order") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (lock.publishing) return sendJson(res, 409, LOCKED);
    return setSectionOrder(req, res, store);
  }

  const sectionMatch = /^\/api\/sections\/(\d+)$/.exec(path);
  if (sectionMatch) {
    if (req.method !== "DELETE") return sendJson(res, 405, { error: "method not allowed" });
    if (lock.publishing) return sendJson(res, 409, LOCKED);
    const id = Number(sectionMatch[1]);
    return respondFromStore(res, async () => {
      await store.deleteSection(id);
      return { ok: true, id };
    });
  }

  if (path === "/api/orphans") {
    if (req.method !== "GET") return sendJson(res, 405, { error: "method not allowed" });
    const sections = await store.listSections();
    const posts = await store.listPosts();
    return sendJson(res, 200, posts.filter((post) => isOrphan(post, sections)));
  }

  if (path === "/api/publish") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (lock.publishing) return sendJson(res, 409, { error: "publish already running" });
    lock.publishing = true;
    try {
      const result = await publish();
      lock.unpublished = false;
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
  const body = await readJson(req, res);
  if (!body) return;
  return respondFromStore(res, () => store.savePost(body.value));
}

// A name that would run past its landing slot is refused here, before the store.
async function saveSection(req, res, store, nameProblem) {
  const body = await readJson(req, res);
  if (!body) return;
  const name = body.value?.name;
  const problem = typeof name === "string" ? nameProblem(name.trim()) : null;
  if (problem) return sendJson(res, 400, { error: problem });
  return respondFromStore(res, () => store.saveSection(body.value));
}

async function setSectionOrder(req, res, store) {
  const body = await readJson(req, res);
  if (!body) return;
  const ids = body.value?.ids;
  if (!Array.isArray(ids)) return sendJson(res, 400, { error: "ids required" });
  return respondFromStore(res, () => store.setCategoryOrder(ids));
}

// Reads and parses a JSON body. Returns { value } on success, or null after it has
// already sent the 415, 413 or 400 response. ({ value } keeps a literal JSON null distinct from failure.)
async function readJson(req, res) {
  const contentType = req.headers["content-type"] ?? "";
  if (!contentType.startsWith("application/json")) {
    sendJson(res, 415, { error: "content-type must be application/json" });
    return null;
  }

  const bytes = await readBytes(req, res, MAX_BODY_BYTES);
  if (!bytes) return;
  try {
    return { value: JSON.parse(bytes.toString("utf8")) };
  } catch {
    sendJson(res, 400, { error: "invalid json" });
    return null;
  }
}

// Runs a store call and answers 200 with its result; ValidationError is 400, anything else 500.
async function respondFromStore(res, run) {
  try {
    return sendJson(res, 200, await run());
  } catch (err) {
    if (err.name === "ValidationError") return sendJson(res, 400, { error: err.message });
    return sendJson(res, 500, { error: err.message });
  }
}

async function readBytes(req, res, limit) {
  try {
    return await readBody(req, limit);
  } catch (err) {
    if (!(err instanceof BodyTooLarge)) throw err;
    res.setHeader("connection", "close");
    sendJson(res, 413, { error: "payload too large" });
    return null;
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
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function sendJson(res, status, body) {
  res.writeHead(status, JSON_HEADERS);
  res.end(JSON.stringify(body));
}
