// Builder: pure function from a snapshot plus templates to a map of output files.
// No I/O here. The caller decides where the files go.

import { isPublishable } from "../store/predicates.mjs";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Newest first: date descending (YYYY-MM-DD compares as a string), then id descending (numeric).
// Returns a new array; the input is not changed.
export function orderPosts(posts) {
  return [...posts].sort((x, y) => {
    if (x.date !== y.date) return x.date < y.date ? 1 : -1;
    return y.id - x.id;
  });
}

// Returns Map<path, contents> for every publishable post plus the index page.
export function build(snapshot, templates) {
  const { sections, posts } = snapshot;

  const publishable = posts.filter((post) => isPublishable(post, sections));
  for (const post of publishable) {
    if (!SLUG_PATTERN.test(post.slug)) {
      throw new Error(`Invalid slug for post ${post.id}: ${JSON.stringify(post.slug)}`);
    }
  }

  const ordered = orderPosts(publishable);
  const files = new Map();
  files.set("index.html", templates.index({ posts: ordered }));
  for (const post of ordered) {
    files.set(`p/${post.slug}.html`, templates.post(post));
  }
  return files;
}
