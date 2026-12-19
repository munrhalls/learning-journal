// Loads the design mocks (public/<prefix><page>.html) at build time. The mocks are the style source:
// their own <style> and DOM are used as is, so a design edit reaches the next build with no code change.
// Missing mock or an unusable one: the build fails and names the file.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SIZES } from "../templates/sizes.mjs";
import { parse, queryAll } from "./dom.mjs";

// Resolved from the repo root of the running code, so Publish from the main checkout reads the designers' files.
let designDir = fileURLToPath(new URL("../../public/", import.meta.url));

export function getDesignDir() {
  return designDir;
}

// Tests point this at a temporary copy of the mocks.
export function setDesignDir(dir) {
  designDir = dir;
}

// Mobile-portrait mocks that are SVG drawings (no markup to reuse): the page borrows the DOM of another
// mock and uses the hand-written CSS from app/templates/hand.mjs. Filled in by hand.mjs.
const HAND = new Map();
export function registerHand(page, hand) {
  HAND.set(page, hand);
}

function read(file) {
  const full = path.join(designDir, file);
  if (!fs.existsSync(full)) throw new Error(`design mock missing: public/${file}`);
  return fs.readFileSync(full, "utf8");
}

// Fallback order when a size has no mock for a page: nearest smaller size of the same orientation, then mobile-portrait.
export function candidates(size) {
  const landscape = size.id.endsWith("landscape") || size.id === "large-desktop";
  const same = SIZES.filter((s) => (s.id.endsWith("landscape") || s.id === "large-desktop") === landscape);
  const smaller = same.slice(0, same.indexOf(size)).reverse();
  return [size, ...smaller, SIZES[0]];
}

function isDrawing(body) {
  return body.children.some((child) => child.type === "el" && child.tag === "svg" && queryAll(child, "text").length > 0);
}

// Returns { file, css, dom, fallback }; dom is a fresh <body> element tree, scripts removed.
export function loadMock(size, page, notes) {
  for (const candidate of candidates(size)) {
    const file = `${candidate.prefix}${page}.html`;
    if (!fs.existsSync(path.join(designDir, file))) continue;
    const mock = parseMock(file, read(file));
    if (candidate !== size) notes?.push(`${size.id}/${page}: no mock, used ${file}`);
    if (isDrawing(mock.dom)) {
      const hand = HAND.get(page);
      if (!hand) throw new Error(`design mock public/${file} is an SVG drawing and has no hand-written fallback`);
      const source = parseMock(`${hand.source}.html`, read(`${hand.source}.html`));
      notes?.push(`${size.id}/${page}: public/${file} is an SVG drawing; markup from ${hand.source}.html, CSS hand-written`);
      return { file: `${hand.source}.html`, css: hand.css, dom: source.dom, hand: true };
    }
    return mock;
  }
  throw new Error(`design mock missing: public/${size.prefix}${page}.html (no fallback found)`);
}

function parseMock(file, html) {
  const root = parse(html);
  const htmlEl = root.children.find((c) => c.tag === "html") ?? root;
  const body = htmlEl.children.find((c) => c.tag === "body");
  if (!body) throw new Error(`design mock public/${file} has no <body>`);
  const css = queryAll(htmlEl, "style")
    .map((style) => style.children.map((c) => c.value).join(""))
    .join("\n");
  body.children = body.children.filter((c) => !(c.type === "el" && c.tag === "script"));
  return { file, css, dom: body };
}
