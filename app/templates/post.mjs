import { escapeHtml } from "./escape.mjs";
import { renderBody } from "./body.mjs";

export function renderPost(post) {
  const title = escapeHtml(post.title);
  const date = escapeHtml(post.date);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
</head>
<body>
<article>
<h1>${title}</h1>
<time datetime="${date}">${date}</time>
${renderBody(post.body)}
</article>
<p><a href="/">Learning Journal</a></p>
</body>
</html>
`;
}
