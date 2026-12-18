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
