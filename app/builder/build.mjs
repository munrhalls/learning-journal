// Builder: pure function from a snapshot plus templates to a map of output files.
// No I/O here. The caller decides where the files go.

import { isPublishable } from "../store/predicates.mjs";
import {
  CONSOLIDATIONS_HREF,
  CONSOLIDATIONS_PATH,
  postHref,
  sectionHref,
  sectionPath,
} from "../store/urls.mjs";
import { landingView, orderPosts, sectionViews } from "./views.mjs";

export { orderPosts } from "./views.mjs";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Returns Map<path, contents> for every page of the site. Drafts and orphans appear nowhere.
export function build(snapshot, templates) {
  const { sections, posts } = snapshot;

  const publishable = posts.filter((post) => isPublishable(post, sections));
  for (const post of publishable) {
    if (!SLUG_PATTERN.test(post.slug)) {
      throw new Error(`Invalid slug for post ${post.id}: ${JSON.stringify(post.slug)}`);
    }
  }

  const { lists, consolidations } = sectionViews(snapshot);
  const files = new Map();

  const nav = [
    { href: CONSOLIDATIONS_HREF, label: "Consolidations" },
    ...lists.filter(({ section }) => section.kind === "category").map(({ section }) => navItem(section)),
    ...lists.filter(({ section }) => section.kind === "page").map(({ section }) => navItem(section)),
  ];
  const orderedPosts = orderPosts(publishable);
  if (templates.landing) {
    const view = landingView(snapshot, { section: sectionHref, post: postHref });
    for (const [file, contents] of templates.landing({ view, nav, posts: orderedPosts })) files.set(file, contents);
  } else {
    files.set("index.html", templates.index({ posts: orderedPosts, nav }));
  }

  files.set(
    CONSOLIDATIONS_PATH,
    templates.consolidations({
      rows: consolidations.map(({ post, number, section }) => ({
        href: postHref(post),
        title: post.title,
        number,
        categoryName: section.name,
        date: post.date,
      })),
    }),
  );

  for (const { section, rows } of lists) {
    files.set(
      sectionPath(section),
      templates.list({
        title: section.name,
        back: { href: "/", label: "Home" },
        rows: rows.map((row) => ({ href: postHref(row.post), title: row.post.title, number: row.number })),
      }),
    );
  }

  for (const { section, rows } of lists) {
    for (const row of rows) {
      files.set(
        `p/${row.post.slug}.html`,
        templates.post({
          post: row.post,
          number: row.number,
          back: { href: sectionHref(section), label: section.name },
          newer: refOrNull(row.newer),
          older: refOrNull(row.older),
        }),
      );
    }
  }

  return files;
}

function navItem(section) {
  return { href: sectionHref(section), label: section.name };
}

function refOrNull(ref) {
  if (!ref) return null;
  return { href: postHref(ref.post), title: ref.post.title, number: ref.number };
}
