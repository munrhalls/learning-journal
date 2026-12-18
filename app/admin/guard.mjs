import { timingSafeEqual } from "node:crypto";

// Pure request guard for the localhost admin: Host, Origin and per-launch secret.
// Inputs come straight from the HTTP request (strings or undefined).
export function checkRequest({ method, host, origin, secret }, { port, secret: expected }) {
  const base = `127.0.0.1:${port}`;

  if (host !== base) {
    return { ok: false, status: 403, reason: "bad host" };
  }

  const expectedOrigin = `http://${base}`;
  const safe = method === "GET" || method === "HEAD";
  const originOk = safe
    ? origin === undefined || origin === expectedOrigin
    : origin === expectedOrigin;
  if (!originOk) {
    return { ok: false, status: 403, reason: "bad origin" };
  }

  if (!secretMatches(secret, expected)) {
    return { ok: false, status: 403, reason: "bad secret" };
  }

  return { ok: true };
}

function secretMatches(secret, expected) {
  if (typeof secret !== "string") return false;
  const a = Buffer.from(secret, "utf8");
  const b = Buffer.from(expected, "utf8");
  // timingSafeEqual throws on unequal lengths, so check the length first.
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
