import { query, queryAll, parentOf, raw } from "../builder/dom.mjs";
import { fillChrome } from "../builder/fill.mjs";
import { MEDIA_ORIGIN } from "../store/media.mjs";
import { renderBody, VIDEO_SCRIPT } from "./body.mjs";
import { composePage } from "./compose.mjs";
import { escapeHtml } from "./escape.mjs";

// The I and AI pages: one screen from the about-i / about-ai mock. The mock's own heading ("About me") stays;
// the posts of the section, newest first, fill the body (each under its title as a subhead).
// input: { key: "i"|"ai", title, posts: [{ title, body }], notes }
export function renderAbout({ key, title, posts, notes }) {
  const resources = {};
  const html =
    posts.length === 0
      ? `<p class="lj-x">No posts yet.</p>`
      : posts.map((post) => `<h2>${escapeHtml(post.title)}</h2>${renderBody(post.body, resources)}`).join("");
  return composePage({
    title,
    page: key === "ai" ? "about-ai" : "about-i",
    notes,
    extraCss: "h2{overflow-wrap:anywhere}",
    preconnect: resources.images && MEDIA_ORIGIN,
    scripts: resources.video ? `${VIDEO_SCRIPT}\n` : "",
    fill: (dom, { file }) => {
      const first = queryAll(dom, "p")[0];
      if (!first) throw new Error(`design mock public/${file}: no body paragraph to fill`);
      const container = parentOf(dom, first);
      const at = container.children.indexOf(first);
      container.children = container.children.filter((c) => !["p", "h2", "ul", "ol"].includes(c.tag));
      container.children.splice(at, 0, raw(html));
      container.attrs["data-lj-pane"] = "";
      fillChrome(dom, { back: { href: "/", label: null } });
      void query;
    },
  });
}
