import { escapeHtml } from "./escape.mjs";

export const BODY_CSS = [
  ".entry h2{margin:20px 0 6px;font-size:15px;line-height:20px;font-weight:bold;color:#fff}",
  ".entry p{margin:0 0 12px;font-size:14px;line-height:20px}",
  ".entry{overflow-wrap:anywhere}",
  ".entry ul,.entry ol{padding-left:22px;font-size:14px;line-height:20px}",
  ".entry pre{overflow:auto;padding:10px;background:#191919;font-size:13px}",
  ".entry img{max-width:100%;height:auto;vertical-align:middle}",
  ".entry .video{display:block;position:relative;width:100%;aspect-ratio:16/9;padding:0;border:0;margin:0 0 12px;background:#191919}",
  ".entry button.video{cursor:pointer;overflow:hidden}",
  ".entry .video img{width:100%;height:100%;object-fit:cover}",
  '.entry button.video::after{content:"▶";position:absolute;inset:0;margin:auto;width:60px;height:44px;background:#000c;color:#ffb000;border-radius:10px;font:22px/44px sans-serif}',
].join("\n");

export const CSS = [
  "html,body{margin:0;background:#000;font-family:sans-serif;color:#f5e6c8}",
  "html{scrollbar-width:thin;scrollbar-color:#f5e6c8 #000}",
  "a{color:#ffb000;text-decoration:none}",
  ".h{height:36px;display:flex;align-items:center;gap:6px;padding:0 12px;font-size:11px;background:#000}",
  ".h>*{opacity:.7}",
  ".h .bk{display:flex;align-items:center;gap:6px;align-self:stretch;color:#f5e6c8}",
  ".h .ic{margin-left:auto;display:flex;gap:18px}",
  ".h .ic a{display:flex}",
  ".h.bar{position:sticky;top:0;z-index:1;border-bottom:1px solid rgba(245,230,200,.25)}",
  "h1{margin:10px 12px 0;padding:0 0 4px;font-size:20px;line-height:26px;color:#ffb000;border-bottom:1.5px solid #f5e6c8}",
  ".rows{padding-top:6px}",
  ".rows a{position:relative;display:flex;gap:10px;margin:0 12px;padding:9px 0;font-size:14px;line-height:18px}",
  '.rows a::after{content:"";position:absolute;left:0;right:0;top:-4px;bottom:-4px}',
  ".rows a b{width:18px;text-align:right;flex:none}",
  ".rows a span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
  ".cons h1{margin:10px 12px 0;padding:0;border:0}",
  ".cons .ln{margin:4px 12px 0;border-top:1.5px solid #f5e6c8;border-radius:1px}",
  ".cons .r{display:block;margin:0 12px;padding:8px 0;border-bottom:1px solid rgba(245,230,200,.25)}",
  ".cons .m{font-size:11px;color:#f5e6c8;opacity:.6}",
  ".cons .t{font-size:14px;line-height:20px;color:#ffb000;margin:1px 0 2px}",
  ".cons .t b{display:inline-block;width:14px;text-align:right;margin-right:4px}",
  ".entry{padding:16px 12px 20px}",
  ".entry h1{margin:0 0 4px;padding:0;border:0}",
  ".entry .d{font-size:11px;opacity:.6;margin:0 0 18px}",
  BODY_CSS,
  ".nav{margin-top:8px;border-top:1.5px solid #f5e6c8}",
  ".nav a{display:flex;align-items:center;gap:8px;min-height:44px;font-size:14px}",
  ".nav .l{font-size:11px;color:#f5e6c8;opacity:.6;width:38px}",
  ".nav .r{flex:1}",
  ".empty{margin:12px;font-size:14px;opacity:.6}",
].join("\n");

export const BACK_ICON =
  '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="#f5e6c8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8,2 L4,6 L8,10"/></svg>';

export const HOME_ICON =
  '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#f5e6c8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5,8 L8,2 L14.5,8 M3,7 V14 H13 V7"/></svg>';

export const NEXT_ICON =
  '<svg class="i" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#ffb000" stroke-width="1.5" aria-hidden="true"><rect x=".75" y=".75" width="14" height="14" rx="4"/><path d="M6.5,4.5 L10,7.75 L6.5,11"/></svg>';

// back = { href, label }. The magnifier is deferred, so it is never rendered.
export function renderHeader({ back, home }) {
  const cls = home ? "h bar" : "h";
  const backLink = `<a class="bk" href="${escapeHtml(back.href)}">${BACK_ICON}<span>${escapeHtml(back.label)}</span></a>`;
  const homeLink = home ? `<span class="ic"><a href="/" aria-label="Home">${HOME_ICON}</a></span>` : "";
  return `<header class="${cls}">${backLink}${homeLink}</header>`;
}

// main is trusted HTML that the caller has already escaped.
export function renderDocument({ title, main, bodyClass, preconnect }) {
  const bodyAttr = bodyClass ? ` class="${escapeHtml(bodyClass)}"` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
${preconnect ? `<link rel="preconnect" href="${escapeHtml(preconnect)}">` : ""}
<style>${CSS}</style>
</head>
<body${bodyAttr}>
${main}
</body>
</html>
`;
}
