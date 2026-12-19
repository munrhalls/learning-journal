import { renderSectionPage } from "./section-page.mjs";

// The Consolidations page: the consolidate mock at every size. A row opens the category post itself.
const KIND = { list: "consolidate", post: "entry-end" };

export function renderConsolidations(input) {
  return renderSectionPage(KIND, input);
}
