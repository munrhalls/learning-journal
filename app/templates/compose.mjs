// Composes one page from the design mocks: for every device size the mock's markup is filled with content and
// its own CSS is scoped to that size's media query. Sizes whose filled markup is identical share one copy.
// Only the copy of the matching size is displayed (display:contents wrapper), so the mock CSS applies unchanged.

import { serialize } from "../builder/dom.mjs";
import { loadMock } from "../builder/mocks.mjs";
import { escapeHtml } from "./escape.mjs";
import "./hand.mjs";
import { SIZES } from "./sizes.mjs";

// Small override layer: only what the mocks cannot carry (frames become the viewport, links, rich body content).
export const BASE_CSS = [
  ".lj-v{display:none}",
  "html,body{overflow:visible}",
  "#l,#m,#s,#c{overflow-y:auto}",
  "a.lj{color:inherit;text-decoration:none}",
  "a.lj::after{content:\"\";position:absolute;inset:-5px 0}",
  ".lj-r{position:relative}",
  ".lj-bk{display:flex;align-items:center;gap:inherit;color:inherit;text-decoration:none;position:relative}",
  ".lj-bk::after,.lj-hm::after{content:\"\";position:absolute;inset:-6px -8px}",
  ".lj-hm{display:flex;position:relative;color:inherit}",
  ".lj-x{opacity:.6;font-size:14px;pointer-events:none}",
  "a[href]{text-decoration:none}",
  "[data-lj-pane] :is(p,li,blockquote) a{color:inherit;text-decoration:underline}",
  "[data-lj-pane]{overflow-wrap:anywhere}",
  "[data-lj-pane] img{max-width:100%;height:auto;vertical-align:middle}",
  "[data-lj-pane] pre{overflow:auto;padding:10px;background:rgba(127,127,127,.18);font-size:.9em}",
  "[data-lj-pane] code{font-size:.92em}",
  "[data-lj-pane] blockquote{margin:0 0 12px;padding-left:12px;border-left:2px solid currentColor;opacity:.85}",
  "[data-lj-pane] .video{display:block;position:relative;width:100%;aspect-ratio:16/9;padding:0;border:0;margin:0 0 12px;background:rgba(127,127,127,.18)}",
  "[data-lj-pane] button.video{cursor:pointer;overflow:hidden}",
  "[data-lj-pane] .video img{width:100%;height:100%;object-fit:cover}",
  '[data-lj-pane] button.video::after{content:"▶";position:absolute;inset:0;margin:auto;width:60px;height:44px;background:#000c;color:#ffb000;border-radius:10px;font:22px/44px sans-serif}',
].join("\n");

// Rich body elements the mocks do not design (lists, code, quotes) take the paragraph's own type from the mock.
function bodyTypeCss(mockCss) {
  const rule = /(?:^|[}\s,])(?:#[\w-]+\s+)?p\s*\{([^}]*)\}/g;
  let size = null;
  let line = null;
  let gap = null;
  let m;
  while ((m = rule.exec(mockCss))) {
    size = /font-size:\s*([\d.]+px)/.exec(m[1])?.[1] ?? size;
    line = /line-height:\s*([\d.]+px)/.exec(m[1])?.[1] ?? line;
    gap = /margin:\s*0 0 ([\d.]+px)/.exec(m[1])?.[1] ?? gap;
  }
  if (!size) return "";
  const type = `font-size:${size};${line ? `line-height:${line};` : ""}`;
  return `[data-lj-pane] ul,[data-lj-pane] ol{${type}margin:0 0 ${gap ?? "12px"};padding-left:1.5em}[data-lj-pane] pre,[data-lj-pane] blockquote{${line ? `line-height:${line};` : ""}}`;
}

// The mocks fix a list row's height for one-line titles; a longer title must grow the row instead of running into the next.
function growRows(mockCss) {
  return mockCss.replace(/(#(?:l|li|m)\s+(?:\.e|li)\{[^}]*?)(?<![-\w])height:(\d+px)/g, "$1min-height:$2");
}

// page: mock page name, or (size) => name. fill(dom, { size, file }) mutates the fresh body tree.
export function composePage({ title, page, fill, notes, preconnect, scripts = "", extraCss = "" }) {
  const copies = new Map();
  let css = "";
  for (const size of SIZES) {
    const name = typeof page === "function" ? page(size) : page;
    const mock = loadMock(size, name, notes);
    fill(mock.dom, { size, file: mock.file });
    const html = mock.dom.children.map(serialize).join("");
    if (!copies.has(html)) copies.set(html, []);
    copies.get(html).push(size);
    css += `@media ${size.media}{${growRows(mock.css)}\n${bodyTypeCss(mock.css)}}\n`;
  }
  let body = "";
  let show = "";
  let n = 0;
  for (const [html, sizes] of copies) {
    n += 1;
    body += `<div class="lj-v lj-v${n}">${html}</div>\n`;
    show += `@media ${sizes.map((s) => s.media).join(",")}{.lj-v${n}{display:contents}}\n`;
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
${preconnect ? `<link rel="preconnect" href="${escapeHtml(preconnect)}">\n` : ""}<style>
${css}${BASE_CSS}
${show}${extraCss}</style>
</head>
<body>
${body}${scripts}</body>
</html>
`;
}
