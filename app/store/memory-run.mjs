// In-memory SQLite runner with the D1 runner contract, for tests and local development.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";

// Resolves `run(sql)` to one `{ results: [...] }` entry per SQL statement, like the D1 runner.
export async function createMemoryRunner() {
  const db = new DatabaseSync(":memory:");
  db.exec(fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));

  return async function run(sql) {
    return sql
      .split(/;\s*/)
      .filter((part) => part.trim() !== "")
      .map((part) => ({ results: db.prepare(part).all().map((row) => ({ ...row })) }));
  };
}
