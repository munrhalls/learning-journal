import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";

const execFileAsync = promisify(execFile);

// Runs `npx wrangler <args>` and resolves with stdout.
// Temp dir and logs live in /dev/shm (RAM), never on disk; removed in finally.
export async function runWrangler(args, { cwd, input } = {}) {
  const tmp = await fs.mkdtemp("/dev/shm/lj-wrangler-");
  try {
    const env = {
      ...process.env,
      WRANGLER_HIDE_BANNER: "true",
      WRANGLER_SEND_METRICS: "false",
      WRANGLER_LOG_PATH: tmp,
      npm_config_logs_dir: tmp,
      TMPDIR: tmp,
      NO_COLOR: "1",
    };
    try {
      const command = execFileAsync("npx", ["wrangler", ...args], {
        cwd: cwd ?? tmp,
        env,
        maxBuffer: 64 * 1024 * 1024,
        timeout: 5 * 60 * 1000,
      });
      // R2 receives the WebP via stdin. A failed command can close its pipe early.
      let pipeError;
      command.child.stdin.on("error", err => { pipeError = err; });
      command.child.stdin.end(input);
      const { stdout } = await command;
      if (pipeError) throw pipeError;
      return stdout;
    } catch (err) {
      // Never include the full args: they can contain post text.
      const detail = String(err.stderr || err.stdout || err.message || "")
        .trim()
        .slice(0, 2000);
      throw new Error(
        "wrangler " + args[0] + " " + (args[1] ?? "") + " failed: " + detail,
      );
    }
  } finally {
    await fs.rm(tmp, { recursive: true, force: true });
  }
}
