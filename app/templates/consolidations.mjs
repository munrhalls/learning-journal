import { CATEGORY_ROWS_CSS, renderSectionPage } from "./section-page.mjs";

// The Consolidations page: the consolidate mock at every size. A row opens the category post itself.
const KIND = { list: "consolidate", post: "entry-end", extraCss: CATEGORY_ROWS_CSS };

export function renderConsolidations(input) {
  return renderSectionPage(KIND, input);
}
