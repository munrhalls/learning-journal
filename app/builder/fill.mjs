// Fills a parsed design mock with real content. The mock's own markup is the template: its placeholder text
// ("Latest entry title", "Dec 7", "data structures · Dec 7") tells which slot a text node is, so the mock's
// ids, classes and structure survive untouched. A placeholder that cannot be placed fails the build.

import { escapeHtml } from "../templates/escape.mjs";
import { addClass, clone, el, hasClass, parentOf, query, queryAll, raw, removeClass, text, textNodes } from "./dom.mjs";

const SHORT = /^[A-Z][a-z]{2} \d{1,2}$/;
const LONG = /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/;
const NUM_TITLE = /^(\d+)(?:&nbsp;|\s)+(\S.*)$/;
const DEMO_SECTIONS = ["data structures", "system design", "learning how to learn", "UX design", "general effectiveness", "testing", "building", "AI"];

function unnbsp(s) {
  return s.replaceAll("&nbsp;", " ").trim();
}

// ctx: { num, title, short, long, section, excerpt, label, href, loremAs, link }
// Replaces every text node under `root` by role. Returns nothing; throws on an unplaceable placeholder.
export function fillTexts(root, ctx, file) {
  walkText(root, (node, parent) => {
    const t = unnbsp(node.value);
    const fail = () => {
      throw new Error(`design mock public/${file}: cannot place the text ${JSON.stringify(t)} (placeholder not recognised)`);
    };
    const set = (value) => {
      node.value = escapeHtml(value);
    };
    if (/^\d+$/.test(t)) {
      if (ctx.num == null) {
        // The number slot is empty for page sections: drop its element when it only holds the number.
        if (parent.tag === "b" || parent.tag === "small") node.value = "";
        else node.value = "";
        parent.attrs["data-lj-empty"] = "";
        return;
      }
      return set(String(ctx.num));
    }
    if (ctx.label && /^(Newer|Older)$/.test(t)) return set(ctx.label);
    if (LONG.test(t)) return set(ctx.long);
    if (SHORT.test(t)) return set(ctx.short);
    const nt = NUM_TITLE.exec(t);
    if (nt && !/^Lorem/.test(nt[2])) {
      node.value = ctx.num == null ? escapeHtml(ctx.title) : `${ctx.num}&nbsp; ${escapeHtml(ctx.title)}`;
      return;
    }
    if (/^.+ · [A-Z][a-z]{2} \d{1,2}$/.test(t)) return set(`${ctx.section} · ${ctx.short}`);
    if (/^from .+ · \d+$/.test(t)) return set(ctx.long);
    if (/^Lorem ipsum/.test(t)) return setTitleOrExcerpt(node, parent, ctx.loremAs === "excerpt" ? "excerpt" : "title", ctx);
    if (/\btitle\b/i.test(t) || DEMO_SECTIONS.includes(t)) return setTitleOrExcerpt(node, parent, "title", ctx);
    fail();
  });
  // Remove elements whose only content was an empty number slot.
  stripEmpty(root);
}

function setTitleOrExcerpt(node, parent, role, ctx) {
  const value = role === "excerpt" ? ctx.excerpt : ctx.title;
  if (role === "title" && ctx.link && ctx.href) {
    node.type = "raw";
    node.value = `<a class="lj" href="${escapeHtml(ctx.href)}">${escapeHtml(value)}</a>`;
  } else {
    node.value = escapeHtml(value);
  }
}

function stripEmpty(node) {
  if (node.type !== "el") return;
  node.children = node.children.filter((c) => {
    if (c.type === "el" && "data-lj-empty" in c.attrs) {
      const keepsContent = c.children.some((k) => (k.type === "text" ? k.value.trim() !== "" : k.type === "el"));
      return keepsContent;
    }
    return true;
  });
  node.children.forEach((c) => {
    if (c.type === "el") delete c.attrs["data-lj-empty"];
    stripEmpty(c);
  });
}

function walkText(node, fn) {
  if (node.type !== "el" || node.tag === "svg") return;
  for (const child of [...node.children]) {
    if (child.type === "text") {
      if (child.value.trim() !== "") fn(child, node);
    } else {
      walkText(child, fn);
    }
  }
}

// Replaces the run of sibling rows (matched by selector) with one filled clone of the first row per item.
// items: [{ ctx, on }]. Returns the new row elements. Throws if the mock has no such rows.
export function fillRows(dom, selectors, items, file, { fixedHeights = false } = {}) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  let rows = [];
  for (const selector of list) {
    rows = queryAll(dom, selector);
    if (rows.length > 0) break;
  }
  if (rows.length === 0) {
    throw new Error(`design mock public/${file}: no list rows found (looked for ${list.join(", ")})`);
  }
  const parent = parentOf(dom, rows[0]);
  const template = rows[0];
  const made = items.map(({ ctx, on }) => {
    const row = clone(template);
    removeClass(row, "on");
    if (on) addClass(row, "on");
    // The mocks fix a row's height for one-line titles; a longer title must grow the row. (Strip rows stay fixed:
    // the dots sit at one row pitch.)
    if (!fixedHeights && row.attrs.style) row.attrs.style = row.attrs.style.replace(/(^|;)\s*height:/, "$1min-height:");
    fillTexts(row, { link: row.tag !== "a", ...ctx }, file);
    if (row.tag === "a") row.attrs.href = ctx.href;
    else addClass(row, "lj-r");
    return row;
  });
  const first = parent.children.indexOf(template);
  parent.children = parent.children.filter((c) => !rows.includes(c));
  if (made.length === 0) {
    // Same tag and class as the design's row, so the message sits at the row's inset at every size.
    const cls = [template.attrs.class, "lj-x"].filter(Boolean).join(" ");
    parent.children.splice(first, 0, el(template.tag, { class: cls }, [text("No posts yet.")]));
  }
  parent.children.splice(first, 0, ...made);
  return made;
}

// The reading pane is the element that holds an h1 followed by a div.d.
export function findPane(dom) {
  for (const d of queryAll(dom, ".d")) {
    const parent = parentOf(dom, d);
    const at = parent.children.indexOf(d);
    const before = parent.children.slice(0, at).reverse().find((c) => c.type === "el");
    if (before?.tag === "h1") return parent;
  }
  return null;
}

// data: { ctx (title,num,long,short,section), bodyHtml, newer, older } ; newer/older: { href, title, num }
export function fillPane(pane, data, file) {
  const h1 = pane.children.find((c) => c.tag === "h1");
  const dEl = pane.children.find((c) => hasClass(c, "d"));
  const nav = pane.children.find((c) => hasClass(c, "nav"));
  const { ctx } = data;
  fillTexts(h1, { ...ctx, link: false }, file);
  dEl.children = [text(escapeHtml(describeDate(textOf(dEl), ctx)))];
  // Body: every child after the date up to the nav is replaced by the rendered post body.
  const keep = pane.children.slice(0, pane.children.indexOf(dEl) + 1);
  const rest = [raw(data.bodyHtml)];
  if (nav) {
    const next = buildNav(nav, data, file);
    if (next) rest.push(next);
  } else if (data.navFallback) {
    const generic = data.navFallback();
    if (generic) rest.push(generic);
  }
  pane.children = [...keep, ...rest];
}

function textOf(node) {
  return unnbsp(textNodes(node).map((n) => n.value).join(" "));
}

// "Published Dec 7, 2026 · data structures" -> keeps the mock's wording, swaps the date, drops demo topics.
function describeDate(mockText, ctx) {
  const parts = mockText.split(" · ").map((part) => part.trim());
  const mapped = [];
  let dated = false;
  for (const part of parts) {
    if (DEMO_SECTIONS.includes(part)) continue;
    if (/^Source of/.test(part)) continue;
    if (/[A-Z][a-z]{2} \d{1,2}(, \d{4})?/.test(part)) {
      mapped.push(part.replace(/[A-Z][a-z]{2} \d{1,2}(, \d{4})?/, ctx.long));
      dated = true;
    } else {
      mapped.push(part);
    }
  }
  if (!dated) mapped.push(ctx.long);
  return mapped.join(" · ");
}

function buildNav(nav, data, file) {
  const template = query(nav, "a");
  if (!template) return null;
  const items = [
    data.newer && { label: "Newer", ref: data.newer },
    data.older && { label: "Older", ref: data.older },
  ].filter(Boolean);
  if (items.length === 0) return null;
  const links = items.map(({ label, ref }) => {
    const a = clone(template);
    fillTexts(a, { num: ref.num, title: ref.title, label, link: false, short: "", long: "", section: "" }, file);
    a.attrs.href = ref.href;
    return a;
  });
  const out = clone(nav);
  out.children = links;
  return out;
}

// Sets the back link (chevron + label), the home link; removes the (deferred) magnifier. Works on the whole mock.
export function fillChrome(dom, { back, home = "/" }) {
  // Magnifier: deferred, never rendered.
  for (const svg of queryAll(dom, "svg")) {
    if (serializePath(svg).includes("M10.5,10.5 L14.5,14.5")) {
      const parent = parentOf(dom, svg);
      parent.children = parent.children.filter((c) => c !== svg);
    }
  }
  // Home icon becomes a link.
  for (const svg of queryAll(dom, "svg")) {
    if (serializePath(svg).includes("M1.5,8 L8,2 L14.5,8")) {
      const parent = parentOf(dom, svg);
      const a = el("a", { class: "lj-hm", href: home, "aria-label": "Home" }, [svg]);
      parent.children[parent.children.indexOf(svg)] = a;
    }
  }
  // Back: the chevron svg plus the label span next to it become one link.
  for (const svg of queryAll(dom, "svg")) {
    if (!serializePath(svg).includes("M8,2 L4,6 L8,10")) continue;
    const parent = parentOf(dom, svg);
    const at = parent.children.indexOf(svg);
    const label = parent.children.slice(at + 1).find((c) => c.type === "el");
    if (!label || label.tag === "h1") throw new Error("design mock: back chevron has no label next to it");
    const labelText = textNodes(label)[0];
    if (!labelText) throw new Error("design mock: back label is empty");
    // "Home" is the mock's own wording for a list screen: keep it and go to the landing.
    const keep = unnbsp(labelText.value) === "Home" || back.label == null;
    if (!keep) labelText.value = escapeHtml(back.label);
    const a = el("a", { class: "lj-bk", href: keep ? "/" : back.href }, [svg, label]);
    parent.children.splice(at, parent.children.indexOf(label) - at + 1, a);
  }
}

function serializePath(svg) {
  return queryAll(svg, "path")
    .map((p) => p.attrs.d ?? "")
    .join(" ");
}

// Right-hand rail of the three-pane layout. items: [{ label, count, href, on }]
// keepFirst: only the first template item is kept as the template, count shown if the template has one.
export function fillRail(dom, { label, items }, file) {
  const rail = query(dom, "#r");
  if (!rail) return false;
  const k = query(rail, ".k");
  if (k && label) k.children = [text(escapeHtml(label))];
  const rows = queryAll(rail, ".i");
  if (rows.length === 0) throw new Error(`design mock public/${file}: rail has no .i items`);
  // The first item may be an "All ..." row with a count; the others follow the mock's second row when it has one.
  const made = items.map((item, index) => {
    const template = rows[index === 0 ? 0 : Math.min(1, rows.length - 1)];
    const hasCount = query(template, ".n") !== null;
    const row = clone(template);
    removeClass(row, "on");
    if (item.on) addClass(row, "on");
    addClass(row, "lj-r");
    Object.assign(row.attrs, item.attrs ?? {});
    const n = query(row, ".n");
    const labelNode = row.children.find((c) => c.type === "text" && c.value.trim() !== "");
    if (!labelNode) throw new Error(`design mock public/${file}: rail item has no label text`);
    labelNode.type = "raw";
    labelNode.value = `<a class="lj" href="${escapeHtml(item.href)}">${item.label == null ? labelNode.value : escapeHtml(item.label)}</a>`;
    if (n) {
      if (item.count == null || !hasCount) row.children = row.children.filter((c) => c !== n);
      else n.children = [text(String(item.count))];
    }
    return row;
  });
  const parent = parentOf(rail, rows[0]) ?? rail;
  const first = parent.children.indexOf(rows[0]);
  parent.children = parent.children.filter((c) => !rows.includes(c));
  parent.children.splice(first, 0, ...made);
  return true;
}
