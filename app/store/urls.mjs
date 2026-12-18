// Public URLs and output-file paths for sections, posts and the consolidations page. Pure.

const KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CONSOLIDATIONS_HREF = "/consolidations";
export const CONSOLIDATIONS_PATH = "consolidations.html";

// Category sections live under /c/<id>; page sections live at /<key>.
export function sectionHref(section) {
  if (section.kind === "category") return `/c/${section.id}`;
  if (section.kind === "page") {
    if (typeof section.key !== "string" || !KEY_PATTERN.test(section.key)) {
      throw new Error(`Invalid key for page section ${section.id}: ${JSON.stringify(section.key)}`);
    }
    return `/${section.key}`;
  }
  throw new Error(`Unknown section kind: ${JSON.stringify(section.kind)}`);
}

// Output file path for a section, relative to the site root.
export function sectionPath(section) {
  return `${sectionHref(section).slice(1)}.html`;
}

export function postHref(post) {
  return `/p/${post.slug}`;
}
