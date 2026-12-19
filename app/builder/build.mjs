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
import { plainExcerpt } from "../templates/format.mjs";
import { journalMonths, landingView, orderPosts, sectionViews } from "./views.mjs";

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

  const categories = lists.filter(({ section }) => section.kind === "category");
  const categoryRail = (current) => ({
    items: categories.map(({ section, rows }) => ({
      label: section.name,
      href: sectionHref(section),
      count: rows.length,
      on: section === current,
    })),
  });
  const allRail = (href, count) => ({ items: [{ label: null, href, count, on: true }] });

  files.set(
    CONSOLIDATIONS_PATH,
    templates.consolidations({
      mode: "list",
      title: "Consolidations",
      name: "Consolidations",
      back: { href: "/", label: "Home" },
      rows: consolidations.map(({ post, number, section }) => rowData(post, number, section.name)),
      selected: consolidations.length
        ? { ...rowData(consolidations[0].post, consolidations[0].number, consolidations[0].section.name), post: consolidations[0].post, newer: null, older: null }
        : null,
      rail: {
        items: [
          { label: null, href: CONSOLIDATIONS_HREF, count: consolidations.length, on: true },
          ...categories.map(({ section, rows }) => ({ label: section.name, href: sectionHref(section), count: rows.length })),
        ],
      },
    }),
  );

  for (const { section, rows } of lists) {
    const data = rows.map((row) => rowData(row.post, row.number, section.name));
    const select = (index) => selection(rows[index], data[index]);
    const common = { name: section.name, rows: data };
    const key = section.kind === "page" ? section.key : null;
    const rail = key === "journal" ? null : key ? allRail(sectionHref(section), rows.length) : categoryRail(section);
    const home = { href: "/", label: "Home" };
    const own = { href: sectionHref(section), label: section.name };

    if (key === "i" || key === "ai") {
      files.set(sectionPath(section), templates.about({ key, title: section.name, posts: rows.map((row) => row.post) }));
      rows.forEach((row) =>
        files.set(`p/${row.post.slug}.html`, templates.about({ key, title: row.post.title, posts: [row.post] })),
      );
    } else if (key === "journal") {
      const entries = data.map(({ href, title, date }) => ({ href, title, date }));
      const { months, openKey } = journalMonths(entries);
      files.set(
        sectionPath(section),
        templates.journal({ mode: "list", title: section.name, back: home, months, openKey, selected: rows.length ? select(0) : null }),
      );
      rows.forEach((row, index) => {
        const open = journalMonths(entries, row.post.date.slice(0, 7));
        files.set(
          `p/${row.post.slug}.html`,
          templates.journal({ mode: "post", title: row.post.title, back: own, months: open.months, openKey: open.openKey, selected: select(index) }),
        );
      });
    } else {
      const listInput = { ...common, mode: "list", title: section.name, back: home, rail, selected: rows.length ? select(0) : null };
      const render = (input) =>
        key ? templates.section(key, input) : input.mode === "post" ? templates.post(input) : templates.list(input);
      files.set(sectionPath(section), render(listInput));
      rows.forEach((row, index) => {
        files.set(
          `p/${row.post.slug}.html`,
          render({ ...common, mode: "post", title: row.post.title, back: own, rail, selectedIndex: index, selected: select(index) }),
        );
      });
    }
  }

  return files;
}

function rowData(post, number, sectionName) {
  return {
    href: postHref(post),
    title: post.title,
    number,
    date: post.date,
    excerpt: plainExcerpt(post.body),
    sectionName,
  };
}

function selection(row, data) {
  return { ...data, post: row.post, newer: refOrNull(row.newer), older: refOrNull(row.older) };
}

function navItem(section) {
  return { href: sectionHref(section), label: section.name };
}

function refOrNull(ref) {
  if (!ref) return null;
  return { href: postHref(ref.post), title: ref.post.title, number: ref.number };
}
