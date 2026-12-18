import { escapeHtml } from "./escape.mjs";

export function renderIndex({ posts, nav = [] }) {
  const navHtml =
    nav.length > 0
      ? `<nav><ul>${nav
          .map((item) => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`)
          .join("")}</ul></nav>\n`
      : "";
  const items = posts
    .map((post) => {
      const slug = escapeHtml(post.slug);
      const title = escapeHtml(post.title);
      const date = escapeHtml(post.date);
      return `<li><a href="/p/${slug}">${title}</a> <time datetime="${date}">${date}</time></li>`;
    })
    .join("\n");
  const list = posts.length > 0 ? `<ul>\n${items}\n</ul>` : "<p>No posts yet.</p>";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Learning Journal</title>
</head>
<body>
<h1>Learning Journal</h1>
${navHtml}${list}
</body>
</html>
`;
}
