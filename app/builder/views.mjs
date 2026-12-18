// Builder views: pure functions from a snapshot to section lists. No I/O.
// The snapshot is never mutated.

import { isPublishable } from "../store/predicates.mjs";

// Newest first: date descending (YYYY-MM-DD compares as a string), then id descending (numeric).
// Returns a new array; the input is not changed.
export function orderPosts(posts) {
  return [...posts].sort(newestFirst);
}

function newestFirst(x, y) {
  if (x.date !== y.date) return x.date < y.date ? 1 : -1;
  return y.id - x.id;
}

// Returns { lists, consolidations }.
// lists: one { section, rows } per section, in snapshot order (empty sections included).
//   Category rows are numbered 1..n by (date, id) ascending; page rows have number null.
//   newer/older are the neighbouring { post, number } within the same list, or null.
// consolidations: every category row, merged and newest first, as { post, number, section }.
export function sectionViews(snapshot) {
  const { sections, posts } = snapshot;
  const publishable = posts.filter((post) => isPublishable(post, sections));

  const lists = sections.map((section) => {
    const own = publishable.filter((post) => post.sectionId === section.id);
    const numbers = new Map();
    if (section.kind === "category") {
      // Reversing the newest-first order gives (date, id) ascending.
      orderPosts(own).reverse().forEach((post, index) => numbers.set(post, index + 1));
    }
    const refs = orderPosts(own).map((post) => ({
      post,
      number: section.kind === "category" ? numbers.get(post) : null,
    }));
    const rows = refs.map((ref, index) => ({
      ...ref,
      newer: refs[index - 1] ?? null,
      older: refs[index + 1] ?? null,
    }));
    return { section, rows };
  });

  const consolidations = lists
    .filter(({ section }) => section.kind === "category")
    .flatMap(({ section, rows }) => rows.map((row) => ({ post: row.post, number: row.number, section })))
    .sort((x, y) => newestFirst(x.post, y.post));

  return { lists, consolidations };
}
