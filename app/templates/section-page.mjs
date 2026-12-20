// Shared page filler for every list-like screen (category, consolidations, decisions, lessons, journey, time):
// a heading, a run of rows, and (in the two- and three-pane layouts) the reading pane and the rail.

import { query, queryAll, text, el } from "../builder/dom.mjs";
import { fillChrome, fillPane, fillRail, fillRows, findPane } from "../builder/fill.mjs";
import { renderBody, VIDEO_SCRIPT } from "./body.mjs";
import { composePage } from "./compose.mjs";
import { MEDIA_ORIGIN } from "../store/media.mjs";
import { escapeHtml } from "./escape.mjs";
import { longDate, shortDate } from "./format.mjs";
import { regenerateStrip } from "./strip.mjs";

const DEMO_HEADINGS = ["data structures", "system design", "learning how to learn", "UX design", "general effectiveness", "testing", "building", "AI"];

// row = { href, title, number|null, date, excerpt?, sectionName? } -> placeholder context
export function rowCtx(row) {
  return {
    num: row.number ?? null,
    title: row.title,
    short: row.date ? shortDate(row.date) : "",
    long: row.date ? longDate(row.date) : "",
    section: row.sectionName ?? "",
    excerpt: row.excerpt ?? "",
    href: row.href,
  };
}

// selected = { post, number|null, href, sectionName?, newer, older } -> reading-pane data (null when there is none)
export function paneData(selected, resources) {
  if (!selected) return null;
  const { post } = selected;
  return {
    ctx: { ...rowCtx({ ...selected, title: post.title, date: post.date }), link: false },
    bodyHtml: renderBody(post.body, resources),
    newer: selected.newer && { href: selected.newer.href, title: selected.newer.title, num: selected.newer.number ?? null },
    older: selected.older && { href: selected.older.href, title: selected.older.title, num: selected.older.number ?? null },
  };
}

// The heading outside the reading pane. A demo category name becomes the real name; the mock's own words stay.
export function fillHeading(dom, pane, { name, count }, file) {
  const h1 = queryAll(dom, "h1").find((h) => !pane || !contains(pane, h));
  if (!h1) return; // single-column reading screens have no heading outside the pane
  const first = h1.children.find((c) => c.type === "text" && c.value.trim() !== "");
  if (first && name != null && DEMO_HEADINGS.includes(first.value.trim())) first.value = escapeHtml(name);
  const small = query(h1, "small");
  if (small) small.children = [text(String(count ?? 0))];
}

function contains(root, target) {
  if (root === target) return true;
  return root.children?.some((c) => c.type === "el" && contains(c, target)) ?? false;
}

// spec: {
//   heading: { name, count }, rowSelectors, rows: [{ ctx, on }], pane (paneData|null),
//   rail: { label, items }|null, back: { href, label }, strip: boolean
// }
export function fillSection(dom, spec, file) {
  const pane = findPane(dom);
  const hasPanes = Boolean(query(dom, "#l") || query(dom, "#m"));
  // A single-column reading screen (rowsOptional, no panes) has no list to fill.
  if (spec.rows && !(spec.rowsOptional && !hasPanes)) fillRows(dom, spec.rowSelectors, spec.rows, file, { fixedHeights: spec.strip });
  fillHeading(dom, pane, spec.heading, file);
  if (pane) {
    if (spec.pane) fillPane(pane, spec.pane, file);
    else pane.children = [el("div", { class: "empty lj-x" }, [text("No posts yet.")])];
    pane.attrs["data-lj-pane"] = "";
  }
  if (spec.rail) fillRail(dom, spec.rail, file);
  if (spec.strip) regenerateStrip(dom, spec.rows.length, file);
  fillChrome(dom, { back: spec.back });
}

// Row selectors, first match wins: three-pane, two-pane, single-column layouts.
export const ROWS = ["#m .e", "#li .e", "#l li", "#c .k", "#c .r", "ul li", "body > .r", "body > a"];

const PANE_PREFIXES = ["tabl-", "deskl-", "deskxl-"];
export const hasPanes = (size) => PANE_PREFIXES.includes(size.prefix);

// kind: { list, post, loremAs, strip }  (list/post: mock page name, or (size) => name)
// input: see the comment at the top of each template; the shape is shared by every list-like page.
export const ENTRY_NAV_CSS = `.nav a,.nav .r,.nav .r2{min-width:0}.nav .r,.nav .r2{white-space:normal;overflow-wrap:anywhere}`;
export const CATEGORY_ROWS_CSS = `.lj-r .t,.lj-r .tt,.lj-r a.lj{min-width:0;overflow-wrap:anywhere}.lj-r a.lj::after{inset:0}`;

export function renderSectionPage(kind, input) {
  const { mode, title, name, back, rows, selected, rail, notes } = input;
  const resources = {};
  const pane = paneData(selected, resources);
  const items = rows.map((row, index) => ({
    ctx: { ...rowCtx(row), loremAs: kind.loremAs },
    on: index === (input.selectedIndex ?? (mode === "list" ? 0 : -1)) && selected != null,
  }));
  const pick = (size) => {
    const page = mode === "post" ? kind.post : kind.list;
    return typeof page === "function" ? page(size) : page;
  };
  return composePage({
    title,
    page: pick,
    notes,
    preconnect: resources.images && MEDIA_ORIGIN,
    scripts: resources.video ? `${VIDEO_SCRIPT}\n` : "",
    extraCss: kind.extraCss,
    fill: (dom, { file, size }) =>
      fillSection(
        dom,
        {
          heading: { name, count: rows.length },
          rowSelectors: ROWS,
          rows: items,
          rowsOptional: mode === "post",
          pane,
          rail,
          back,
          strip: kind.strip === true && pick(size) === kind.list,
        },
        file,
      ),
  });
}
