import MarkdownIt from "markdown-it";
import { parseImage } from "../store/media.mjs";
import { escapeHtml } from "./escape.mjs";

// Keep raw HTML off and let the parser handle escaping, nesting and unsafe link schemes.
const md = new MarkdownIt({ html: false });
md.renderer.rules.softbreak = () => "<br>";

md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const src = token.attrGet("src");
  const alt = escapeHtml(renderer.renderInlineAsText(token.children, options, env));
  const image = parseImage(src);
  if (!image) return alt;
  const { width, height, srcset } = image;
  const sizes = `(max-width: ${width + 24}px) calc(100vw - 24px), ${width}px`;
  const lazy = env.lead && !env.resources.images ? "" : ' loading="lazy"';
  env.resources.images = true;
  return `<img alt="${alt}" src="${src}" srcset="${srcset}" sizes="${sizes}" width="${width}" height="${height}"${lazy}>`;
};

function youtubeId(line) {
  if (!/^https?:\/\/\S+$/i.test(line)) return null;
  const url = URL.parse(line);
  if (!url || url.username || url.password || url.port) return null;
  let id;
  if (url.hostname === "youtu.be") {
    id = url.pathname.slice(1);
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
    id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : /^\/(?:shorts|embed|live)\/([^/]+)$/.exec(url.pathname)?.[1];
  }
  return /^[\w-]{11}$/.test(id ?? "") ? id : null;
}

// A block rule can interrupt a paragraph without rewriting code blocks or inline links.
md.block.ruler.before("lheading", "youtube", (state, line, end, silent) => {
  const start = state.bMarks[line] + state.tShift[line];
  const id = youtubeId(state.src.slice(start, state.eMarks[line]).trimEnd());
  if (!id) return false;
  if (!silent) {
    state.push("youtube", "button", 0).content = id;
    state.line = line + 1;
  }
  return true;
}, { alt: ["paragraph"] });

md.renderer.rules.youtube = (tokens, index, options, env) => {
  env.resources.video = true;
  const id = tokens[index].content;
  return `<button type="button" class="video" data-youtube="${id}" aria-label="Play YouTube video">` +
    `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"></button>\n`;
};

export const VIDEO_SCRIPT = `<script>
document.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-youtube]");
  if (!button) return;
  const frame = document.createElement("iframe");
  frame.className = "video";
  frame.title = "YouTube video";
  frame.allow = "autoplay; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.src = "https://www.youtube-nocookie.com/embed/" + button.dataset.youtube + "?autoplay=1";
  button.replaceWith(frame);
  frame.focus();
});
</script>`;

export function renderBody(text, resources = {}) {
  const source = String(text);
  return md.render(source, { resources, lead: source.trimStart().startsWith("![") }).trimEnd();
}
