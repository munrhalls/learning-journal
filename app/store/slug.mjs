const MAX_LENGTH = 80;
const FALLBACK = "post";

// Turns a post title into a lowercase ASCII slug: [a-z0-9] words joined by
// single dashes, at most 80 characters, never empty.
export function slugify(title) {
  const slug = String(title)
    .toLowerCase()
    .replaceAll("ł", "l") // does not decompose under NFKD, so map it first
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_LENGTH)
    .replace(/-+$/, "");
  return slug || FALLBACK;
}

// Returns the slugified title, or the first "<slug>-N" (N >= 2) not in `taken`.
// `taken` may be any iterable of slugs.
export function uniqueSlug(title, taken) {
  const used = new Set(taken);
  const base = slugify(title);
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
}
