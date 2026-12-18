import { escapeHtml } from "./escape.mjs";
import { renderDocument, renderHeader } from "./layout.mjs";

// back = { href, label }; rows = [{ href, title, number }], number is an integer or null.
export function renderList({ title, back, rows }) {
  const header = renderHeader({ back, home: false });
  const heading = `<h1>${escapeHtml(title)}</h1>`;
  const body =
    rows.length > 0
      ? `<div class="rows">\n${rows.map(renderRow).join("\n")}\n</div>`
      : `<p class="empty">No posts yet.</p>`;
  const main = [header, heading, body].join("\n");
  return renderDocument({ title, main });
}

function renderRow({ href, title, number }) {
  const num = number !== null ? `<b>${number}</b>` : "";
  return `<a href="${escapeHtml(href)}">${num}<span>${escapeHtml(title)}</span></a>`;
}
