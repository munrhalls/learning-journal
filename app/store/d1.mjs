import { runWrangler } from "../wrangler.mjs";

// Returns `async function run(sql)` that executes SQL against the remote D1 database
// and resolves with the array of statement results.
export function createD1Runner({ database = "learning-journal" } = {}) {
  return async function run(sql) {
    const out = await runWrangler([
      "d1",
      "execute",
      database,
      "--remote",
      "--json",
      "--command",
      sql,
    ]);
    // Skip any text printed before the JSON array.
    const parsed = JSON.parse(out.slice(out.indexOf("[")));
    if (!Array.isArray(parsed) || parsed.some((entry) => entry?.success !== true)) {
      throw new Error("D1 query failed");
    }
    return parsed;
  };
}
