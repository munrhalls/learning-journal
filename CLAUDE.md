# Learning Journal

Install once with `npm ci`. Check with `node --test`. Run the admin with `npm start`. Publish without the admin (design agents, after an approved round): `npm run publish`; the site is built from the mocks in `public/` as they are in this checkout. Chrome opens in Incognito so previews stay out of the regular disk cache.
Code: ES modules (`.mjs`), Node 22, markdown-it for safe Markdown and sharp for in-memory WebP, double quotes, semicolons. Tests live in `test/*.test.mjs` using `node:test` and `node:assert/strict`.
Layout: `app/store` (ContentStore on D1), `app/builder` (pure), `app/publisher`, `app/admin` (node:http server + one HTML page), `app/templates`, `test/`.

Hard constraints (5):
1. $0 beyond the Cloudflare Workers Paid plan; never enable anything billable.
2. No content or media on the laptop disk: build output only in /dev/shm/lj-site (deleted after deploy); wrangler runs with cwd and logs in /dev/shm.
3. The repo is PUBLIC: never commit content, tokens, `.wrangler/`, `.env*`.
4. Never touch design files (`public/`, `design/`, `.claude/skills/design-loop/`, `*.png`).
5. The admin binds 127.0.0.1 only and checks Host, Origin and a per-launch secret on every request.
