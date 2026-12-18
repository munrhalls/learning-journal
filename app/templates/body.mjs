import { escapeHtml } from "./escape.mjs";

// Slice 0 renders plain paragraphs only. This file is the seam where
// slice 2 plugs in the Markdown renderer.
export function renderBody(text) {
  return String(text)
    .replaceAll("\r\n", "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .map((block) => `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`)
    .join("\n");
}
