// Publisher: read the store once, build into a RAM dir, deploy, always delete the dir.
// The build dir lives in /dev/shm (RAM). It is removed in finally, on success and on failure.

import fs from "node:fs/promises";
import path from "node:path";

export const SITE_DIR = "/dev/shm/lj-site";

// Rejects empty, NUL-containing, absolute and ".." output paths.
function checkRelativePath(rel) {
  if (typeof rel !== "string" || rel === "") {
    throw new Error("publish: empty output path");
  }
  if (rel.includes("\0")) {
    throw new Error("publish: NUL byte in output path");
  }
  if (path.isAbsolute(rel)) {
    throw new Error("publish: absolute output path: " + rel);
  }
  if (rel.split(/[\\/]/).includes("..")) {
    throw new Error("publish: '..' in output path: " + rel);
  }
}

// `build` returns a Map of relative path -> string content. Deploy runs with the files in `dir`.
export async function publishSite({ store, build, templates, dir = SITE_DIR, deploy }) {
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  try {
    const snapshot = await store.snapshot();
    const files = build(snapshot, templates);
    for (const [rel, content] of files) {
      checkRelativePath(rel);
      const target = path.join(dir, rel);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, content);
    }
    await deploy();
    return { files: files.size };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
