// Entry point for `npm start`: starts the localhost admin and prints its URL.
// Wiring only. The modules it connects are tested on their own.

import crypto from "node:crypto";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { createAdminServer } from "./server.mjs";
import { createStore } from "../store/store.mjs";
import { createD1Runner } from "../store/d1.mjs";
import { createImageUploader } from "../store/images.mjs";
import { putWebP } from "../store/r2.mjs";
import { build } from "../builder/build.mjs";
import { templates } from "../templates/templates.mjs";
import { publishSite, SITE_DIR } from "../publisher/publish.mjs";
import { createDeployer } from "../publisher/deploy.mjs";

const secret = crypto.randomBytes(24).toString("base64url");
const pageHtml = await fs.readFile(new URL("./page.html", import.meta.url), "utf8");

const store = createStore(createD1Runner(), createImageUploader(putWebP));
const deploy = createDeployer();
const publish = () => publishSite({ store, build, templates, dir: SITE_DIR, deploy });

const server = createAdminServer({ store, publish, secret, pageHtml });

server.listen(Number(process.env.LJ_PORT ?? 0), "127.0.0.1", () => {
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/?k=${secret}`;
  console.log(`Admin: ${url}`);
  console.log("Ctrl+C to stop.");

  if (!process.env.LJ_NO_OPEN) {
    // A regular browser profile can persist the immutable media in its disk cache.
    spawn("google-chrome", ["--incognito", url], { stdio: "ignore", detached: true })
      .on("error", () => {})
      .unref();
  }
});

function shutdown() {
  const timer = setTimeout(() => process.exit(0), 2000);
  timer.unref();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
