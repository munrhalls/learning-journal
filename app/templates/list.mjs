import { CATEGORY_ROWS_CSS, ENTRY_NAV_CSS, renderSectionPage } from "./section-page.mjs";

// Category list (/c/<id>) and the post page of a category (/p/<slug>). The mocks: topic-long and entry-end.
// Single-column sizes show the list on the list page and only the reading screen on the post page;
// the two- and three-pane sizes show list and reading pane together, the selected row marked.
const CATEGORY = { list: "topic-long", post: "entry-end", extraCss: `${CATEGORY_ROWS_CSS}${ENTRY_NAV_CSS}` };

// input: { mode: "list"|"post", title, name, back, rows, selected, selectedIndex?, rail, notes }
// rows: [{ href, title, number, date }]; selected: { post, number, href, newer, older } | null
export function renderCategory(input) {
  return renderSectionPage(CATEGORY, input);
}

export const renderList = (input) => renderCategory({ ...input, mode: "list" });
