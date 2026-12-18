// Landing shell for `/` and the per-size art files /l/<id>.svg (+ /l/<id>.js for the fit script).
// The shell is tiny. An inline script in <head> picks the SIZES entry that matches the viewport,
// fetches that size's art at once, inlines it, and picks again on resize or rotation.

import { escapeHtml } from "./escape.mjs";
import { SIZES } from "./sizes.mjs";
import { renderLandingArt } from "./landing-art.mjs";

export { LandingDesignError } from "./landing-art.mjs";

export const LANDING_ART_DIR = "l";

// Plain-link fallback for readers without script (and for a failed art fetch).
function fallbackNav(nav, posts) {
  const links = nav.map((n) => `<li><a href="${escapeHtml(n.href)}">${escapeHtml(n.label)}</a></li>`).join("");
  const latest = posts
    .slice(0, 12)
    .map((p) => `<li><a href="/p/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`)
    .join("");
  return `<nav id="fb" hidden><ul>${links}</ul>${latest ? `<ul>${latest}</ul>` : ""}</nav>`;
}

const LOADER = (sizes) => `(function(){
var S=${JSON.stringify(sizes)},cache={},cur=null;
function pick(){for(var i=0;i<S.length;i++)if(matchMedia(S[i].media).matches)return S[i];return S[0]}
function get(s){return cache[s.id]||(cache[s.id]=fetch("/${LANDING_ART_DIR}/"+s.id+".svg").then(function(r){if(!r.ok)throw 0;return r.text()}))}
function sync(){var m=document.getElementById("more"),n=m?m.children.length/2:0,a=document.querySelectorAll("a[data-x]");for(var i=0;i<a.length;i++)a[i].style.display=+a[i].getAttribute("data-x")<n?"":"none"}
function fail(){var f=document.getElementById("fb");if(f)f.hidden=false}
function show(s){get(s).then(function(t){if(pick()!==s)return;var h=document.getElementById("lj");h.innerHTML=t;cur=s;if(s.js){var e=document.createElement("script");e.src="/${LANDING_ART_DIR}/"+s.id+".js";e.onload=sync;h.appendChild(e)}},fail)}
var first=pick();get(first);
function ready(){show(pick());var t;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(function(){var s=pick();if(s!==cur)show(s);else if(cur&&cur.js&&window.__ljFit){window.__ljFit();sync()}},60)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready);else ready()
})();`;

// Returns the HTML of `/`. `sizes` = [{ id, media, js }] for every size that has art.
export function renderLandingShell({ sizes, nav = [], posts = [] }) {
  const list = sizes.map(({ id, media, js }) => ({ id, media, js: Boolean(js) }));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Learning Journal</title>
<style>html,body{margin:0;min-height:100%;background:#fff}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}#fb{font:14px sans-serif;padding:12px}#fb a{color:#000}#lj{line-height:0}</style>
<noscript><style>#fb[hidden]{display:block}</style></noscript>
<script>${LOADER(list)}</script>
</head>
<body>
<h1 class="sr">Learning Journal</h1>
<div id="lj"></div>
${fallbackNav(nav, posts)}
</body>
</html>
`;
}

// Every landing file for the site, keyed by output path. `view` = { categories, journal }.
export function renderLanding({ view, nav = [], posts = [], designDir }) {
  const files = new Map();
  const sizes = [];
  for (const size of SIZES) {
    const art = renderLandingArt(size, view, designDir ? { designDir } : undefined);
    files.set(`${LANDING_ART_DIR}/${size.id}.svg`, art.svg);
    if (art.script) files.set(`${LANDING_ART_DIR}/${size.id}.js`, art.script);
    sizes.push({ id: size.id, media: size.media, js: Boolean(art.script) });
  }
  files.set("index.html", renderLandingShell({ sizes, nav, posts }));
  return files;
}
