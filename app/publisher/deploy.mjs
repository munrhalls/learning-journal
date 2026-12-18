// Deployer: runs `wrangler deploy` from the repo root, where wrangler.jsonc points the
// assets directory at /dev/shm/lj-site.

import { fileURLToPath } from "node:url";
import { runWrangler } from "../wrangler.mjs";

export function createDeployer({ cwd = fileURLToPath(new URL("../..", import.meta.url)) } = {}) {
  return async function deploy() {
    return runWrangler(["deploy"], { cwd });
  };
}
