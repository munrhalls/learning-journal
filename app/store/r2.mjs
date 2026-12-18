import { runWrangler } from "../wrangler.mjs";

export const BUCKET = "learning-journal-media";

export function putWebP(key, data) {
  return runWrangler([
    "r2", "object", "put", `${BUCKET}/${key}`, "--remote", "--pipe",
    "--content-type", "image/webp",
    "--cache-control", "public, max-age=31536000, immutable",
  ], { input: data });
}
