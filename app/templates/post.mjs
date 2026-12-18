import { escapeHtml } from "./escape.mjs";
import { renderBody } from "./body.mjs";
import { NEXT_ICON, renderDocument, renderHeader } from "./layout.mjs";
import { longDate } from "./format.mjs";

// item = { href, title, number|null }
function renderRow(label, item) {
  const num = item.number !== null ? `<b>${item.number}</b> ` : "";
  return `<a href="${escapeHtml(item.href)}"><span class="l">${label}</span><span class="r">${num}${escapeHtml(item.title)}</span>${NEXT_ICON}</a>`;
}

export function renderPost({ post, number, back, newer, older }) {
  const prefix = number !== null ? `${number}&nbsp; ` : "";
  const rows = [];
  if (newer) rows.push(renderRow("Newer", newer));
  if (older) rows.push(renderRow("Older", older));
  const nav = rows.length > 0 ? `<nav class="nav">${rows.join("")}</nav>` : "";
  const main =
    renderHeader({ back, home: true }) +
    `<article class="entry"><h1>${prefix}${escapeHtml(post.title)}</h1>` +
    `<div class="d">Published ${longDate(post.date)}</div>` +
    renderBody(post.body) +
    nav +
    "</article>";
  return renderDocument({ title: post.title, main });
}
