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

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Journal grouping. rows: newest-first [{ href, title, date }] ("YYYY-MM-DD"). Returns
// { months: [{ key: "YYYY-MM", label: "December 2026", entries }], openKey } with months newest first and
// openKey = the month of the newest entry (null when there are none). `pinned` (a month key) overrides the open month.
export function journalMonths(rows, pinned = null) {
  const months = [];
  for (const row of rows) {
    const key = row.date.slice(0, 7);
    let month = months.find((m) => m.key === key);
    if (!month) {
      const name = MONTH_NAMES[Number(key.slice(5, 7)) - 1];
      if (!name) throw new Error(`Invalid date: ${row.date}`);
      month = { key, label: `${name} ${key.slice(0, 4)}`, entries: [] };
      months.push(month);
    }
    month.entries.push(row);
  }
  months.sort((x, y) => (x.key < y.key ? 1 : x.key > y.key ? -1 : 0));
  return { months, openKey: pinned ?? months[0]?.key ?? null };
}

// Landing data: the first 8 consolidation categories in the owner's order and the newest live
// journal posts (the landing shows 3; taller portrait screens show up to 12). Fewer is fine.
export const LANDING_CATEGORIES = 8;
export const LANDING_JOURNAL_POSTS = 12;

export function landingView(snapshot, hrefs) {
  const { sections, posts } = snapshot;
  const categories = sections
    .filter((section) => section.kind === "category")
    .sort((x, y) => x.ord - y.ord)
    .slice(0, LANDING_CATEGORIES)
    .map((section) => ({ name: section.name, href: hrefs.section(section) }));
  const journal = sections.find((section) => section.kind === "page" && section.key === "journal");
  const rows = journal
    ? orderPosts(posts.filter((post) => post.sectionId === journal.id && isPublishable(post, sections)))
        .slice(0, LANDING_JOURNAL_POSTS)
        .map((post) => ({ title: post.title, date: post.date, href: hrefs.post(post) }))
    : [];
  return { categories, journal: rows };
}
