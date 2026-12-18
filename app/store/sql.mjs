// Turns a JS value into a SQL literal for D1 (SQLite).
// Strings go out as hex blobs cast to text: the payload is only [0-9a-f],
// so no quoting or escaping is ever needed and injection cannot happen.

export function lit(value) {
  if (typeof value === "string") {
    if (value === "") return "''";
    return `CAST(X'${Buffer.from(value, "utf8").toString("hex")}' AS TEXT)`;
  }
  if (Number.isSafeInteger(value)) return String(value);
  if (value === null) return "NULL";
  throw new TypeError(`lit: unsupported value ${typeof value}`);
}
