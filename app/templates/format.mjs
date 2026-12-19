const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Parses "YYYY-MM-DD" by hand so no timezone can shift the date.
function parse(iso) {
  const parts = String(iso).split("-");
  const [year, month, day] = parts;
  if (
    parts.length !== 3 ||
    !/^\d{4}$/.test(year) ||
    !/^\d{2}$/.test(month) ||
    !/^\d{2}$/.test(day) ||
    Number(month) < 1 ||
    Number(month) > 12
  ) {
    throw new Error(`Invalid date: ${iso}`);
  }
  return { month: MONTHS[Number(month) - 1], day: String(Number(day)), year };
}

export function shortDate(iso) {
  const { month, day } = parse(iso);
  return `${month} ${day}`;
}

export function longDate(iso) {
  const { month, day, year } = parse(iso);
  return `${month} ${day}, ${year}`;
}

// One plain-text line from a Markdown body for list rows (Decisions): the first prose paragraph, markup removed.
// The row's CSS cuts it to one line; this only caps the length.
export function plainExcerpt(markdown, max = 160) {
  for (const line of String(markdown).split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "" || /^(#|!\[|```|https?:\/\/\S+$)/.test(trimmed)) continue;
    const plain = trimmed
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`>#]/g, "")
      .replace(/^[-+]\s+|^\d+\.\s+/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (plain !== "") return plain.slice(0, max);
  }
  return "";
}
