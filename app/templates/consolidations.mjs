import { escapeHtml } from "./escape.mjs";
import { shortDate } from "./format.mjs";
import { renderDocument, renderHeader } from "./layout.mjs";

// rows = [{ href, title, number, categoryName, date }], newest first, in the order given.
export function renderConsolidations({ rows }) {
  const header = renderHeader({ back: { href: "/", label: "Home" }, home: false });
  const heading = `<h1>Consolidations</h1><div class="ln"></div>`;
  const items = rows.map(renderRow);
  const empty = rows.length === 0 ? `<p class="empty">No consolidations yet.</p>` : "";
  const main = [header, heading, ...items, empty].filter((part) => part !== "").join("\n");
  return renderDocument({ title: "Consolidations", bodyClass: "cons", main });
}

function renderRow({ href, title, number, categoryName, date }) {
  const meta = `${escapeHtml(categoryName)} · ${shortDate(date)}`;
  return `<a class="r" href="${escapeHtml(href)}"><div class="m">${meta}</div><div class="t"><b>${number}</b>${escapeHtml(title)}</div></a>`;
}
