import { addClass, clone, el, hasClass, parentOf, query, queryAll, raw, removeClass, text } from "../builder/dom.mjs";
import { fillChrome, fillPane, fillRail, fillTexts, findPane } from "../builder/fill.mjs";
import { MEDIA_ORIGIN } from "../store/media.mjs";
import { VIDEO_SCRIPT } from "./body.mjs";
import { composePage } from "./compose.mjs";
import { escapeHtml } from "./escape.mjs";
import { paneData, rowCtx, hasPanes } from "./section-page.mjs";

// The Learning journal: entries grouped by month. One month is open (the month of the newest live journal post);
// "all months" collapses it, tapping a month opens it and closes the others (script below).
// Mocks: journal-long (month header, pinned, entries), journal-entry for a single-column post, three panes at deskxl.
const KIND = { list: "journal-long", post: (size) => (hasPanes(size) ? "journal-long" : "journal-entry") };

const UP = "M4.5,9.5 L7.75,6 L11,9.5";
const DOWN = "M4.5,6.5 L7.75,10 L11,6.5";

export const JOURNAL_CSS = [
  "[hidden]{display:none!important}",
  ".lj-mo>.m{position:relative;cursor:pointer}",
  ".lj-mo>.m::after{content:\"\";position:absolute;inset:-7px 0}",
  ".lj-mo>.pin{position:sticky;top:0;z-index:1;background:#fff}",
  "#m>.lj-mo{height:100%}",
  "#r .i[data-m]{cursor:pointer}",
  "/* Row pitch is fixed; truncate long titles within their own clickable row. */",
  ".e.lj-r a.lj{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;max-width:100%}",
  ".e.lj-r a.lj::after{inset:0}",
].join("\n");

export const JOURNAL_SCRIPT = `<script>
(function () {
  function show(key) {
    document.querySelectorAll(".lj-mo").forEach(function (mo) {
      var open = mo.dataset.m === key;
      if (mo.parentElement.id === "m") { mo.hidden = !open; return; }
      mo.classList.toggle("lj-open", open);
      Array.prototype.forEach.call(mo.children, function (part) {
        if (part.classList.contains("lj-cl")) part.hidden = open;
        else part.hidden = !open;
      });
      mo.setAttribute("aria-expanded", open);
    });
    document.querySelectorAll("#r .i[data-m]").forEach(function (i) { i.classList.toggle("on", i.dataset.m === key); });
  }
  function act(target) {
    var rail = target.closest("#r .i[data-m]");
    if (rail) return show(rail.dataset.m), true;
    var head = target.closest(".lj-mo>.m");
    if (!head) return false;
    show(head.classList.contains("pin") ? "" : head.parentElement.dataset.m);
    return true;
  }
  document.addEventListener("click", function (e) { if (act(e.target)) e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && act(e.target)) e.preventDefault();
  });
})();
</script>`;

function setFirstText(node, value) {
  const t = node.children.find((c) => c.type === "text" && c.value.trim() !== "");
  if (!t) throw new Error("design mock: month header has no label text");
  t.value = escapeHtml(value);
}

function setCount(node, count) {
  const c = query(node, ".c");
  if (c) c.children = [text(String(count))];
}

function entryNode(template, entry, on, file) {
  const row = clone(template);
  removeClass(row, "on");
  if (on) addClass(row, "on");
  addClass(row, "lj-r");
  fillTexts(row, { ...rowCtx(entry), link: true, loremAs: "title" }, file);
  return row;
}

// Single-column and two-pane layouts: month headers and entries stacked in #c.
function fillStacked(dom, { months, openKey, selectedHref }, file) {
  const c = query(dom, "#c");
  const pin = c && query(c, ".m.pin");
  const entry = c && query(c, ".e");
  if (!pin || !entry) throw new Error(`design mock public/${file}: journal needs #c with .m.pin and .e`);
  const closed = clone(pin);
  removeClass(closed, "pin");
  addClass(closed, "lj-cl");
  closed.children = closed.children.filter((child) => !hasClass(child, "a"));
  const cc = query(closed, ".c");
  if (cc) delete cc.attrs.style;
  for (const path of queryAll(closed, "path")) if (path.attrs.d === UP) path.attrs.d = DOWN;
  closed.attrs.role = pin.attrs.role = "button";
  closed.attrs.tabindex = pin.attrs.tabindex = "0";
  c.children = months.map((month) => {
    const open = month.key === openKey;
    const head = clone(pin);
    setFirstText(head, month.label);
    setCount(head, month.entries.length);
    head.hidden = undefined;
    const shut = clone(closed);
    setFirstText(shut, month.label);
    setCount(shut, month.entries.length);
    const list = el(
      "div",
      { class: "lj-en" },
      month.entries.map((e) => entryNode(entry, e, e.href === selectedHref, file)),
    );
    const sp = el("div", { class: "sp" });
    const parts = [head, shut, list, sp];
    parts.forEach((part, i) => {
      const show = i === 1 ? !open : open;
      if (!show) part.attrs.hidden = "";
    });
    return el("div", { class: `lj-mo${open ? " lj-open" : ""}`, "data-m": month.key }, parts);
  });
}

// Three-pane layout: months in the rail, one entry list per month in the middle (the script swaps them).
function fillRailed(dom, { months, openKey, selectedHref }, file) {
  const mid = query(dom, "#m");
  const h1 = query(mid, "h1");
  const entry = query(mid, ".e");
  if (!h1 || !entry) throw new Error(`design mock public/${file}: journal needs #m with h1 and .e`);
  const wrapper = mid.children.find((c) => c.type === "el" && c.tag === "div");
  const wrapStyle = (wrapper?.attrs.style ?? "").replace("overflow:hidden", "overflow-y:auto");
  fillRail(
    dom,
    {
      items: months.map((month) => ({
        label: month.label,
        count: month.entries.length,
        href: `#${month.key}`,
        on: month.key === openKey,
        attrs: { "data-m": month.key },
      })),
    },
    file,
  );
  mid.children = months.map((month) => {
    const head = clone(h1);
    setFirstText(head, month.label);
    const small = query(head, "small");
    if (small) small.children = [text(String(month.entries.length))];
    const list = el(
      "div",
      { style: wrapStyle },
      month.entries.map((e) => entryNode(entry, e, e.href === selectedHref, file)),
    );
    const block = el("div", { class: "lj-mo", "data-m": month.key }, [head, list]);
    if (month.key !== openKey) block.attrs.hidden = "";
    return block;
  });
}

// input: { mode: "list"|"post", title, back, months: [{ key, label, entries: [{ href, title, date }] }], openKey,
//          selected: { post, number, href, newer, older }|null, notes }
export function renderJournal(input) {
  const { mode, title, back, months, openKey, selected, notes } = input;
  const resources = {};
  const pane = paneData(selected, resources);
  const state = { months, openKey, selectedHref: selected?.href ?? null };
  return composePage({
    title,
    page: mode === "post" ? KIND.post : KIND.list,
    notes,
    preconnect: resources.images && MEDIA_ORIGIN,
    scripts: `${JOURNAL_SCRIPT}\n${resources.video ? `${VIDEO_SCRIPT}\n` : ""}`,
    extraCss: JOURNAL_CSS,
    fill: (dom, { file }) => {
      const paneEl = findPane(dom);
      if (query(dom, "#r")) fillRailed(dom, state, file);
      else if (query(dom, "#c")) fillStacked(dom, state, file);
      if (paneEl) {
        if (pane) fillPane(paneEl, pane, file);
        else paneEl.children = [el("div", { class: "empty lj-x" }, [text("No posts yet.")])];
        paneEl.attrs["data-lj-pane"] = "";
      } else if (mode === "post") {
        throw new Error(`design mock public/${file}: no reading pane found`);
      }
      fillChrome(dom, { back });
      void raw;
      void parentOf;
    },
  });
}
