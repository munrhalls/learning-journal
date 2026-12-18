import { renderCategory } from "./list.mjs";

// A category post page: the reading screen from the entry-end mock (see list.mjs).
export function renderPost(input) {
  return renderCategory({ ...input, mode: "post" });
}
