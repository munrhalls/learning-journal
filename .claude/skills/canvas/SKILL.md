---
name: canvas
description: Draw-and-talk canvas for system design. Gives the user a blank (or pre-drawn) canvas link; they draw arrows, shapes and notes, press Ctrl+S, say "Done", and the agent reads the drawing and replies in text. No site editing. Use when the user invokes /canvas, says "Done" after annotating a /canvas link, or asks for a canvas to sketch on.
triggers:
  - user
---

# canvas

The user draws, the agent reads and answers. Nothing is edited. Not for visual design of the site (that is `design-loop`).

## Open a canvas

`bash .claude/skills/canvas/canvas.sh <slug> [html-file] [width=1600] [height=1000]`

- `slug`: lowercase `a-z`, `0-9`, `-`; not `assets`, `health`, `save`, `notes`, `src`. Default `system`. One slug = one canvas, one link.
- No `html-file`: blank white. With one: that page is the backdrop (use it to pre-draw a diagram; write it outside the repo).
- Size is css px; the PNG is 2x. The canvas is larger than the backdrop, so the user can draw beyond it.
- Reply with the printed link as the last line. Keep the printed `data:` folder.
- Additive: re-running a slug archives the saved `annotated.png` to `<data>/rounds/NN.png` and uses the newest one as the new backdrop, so earlier drawing is never lost. An explicit `html-file` overrides the backdrop and is itself archived as the next round; to keep the user's drawing, include the newest `rounds/NN.png` in that page as an `<img>` at its natural size (png px / 2 = css px) and put new content beside it, never over it. Earlier rounds are flattened: the user can draw over them but not move or edit them.
- `annotated.png` and `notes.txt` are wiped on each open (no stale reads); `notes.txt` covers only the latest round's text, the PNG carries the rest.

## On "Done"

1. Read `annotated.png` and `notes.txt` from the `data:` folder (it ends in `/<slug>`). Notes carry exact wording and x,y; the PNG shows what each arrow points at.
2. If `annotated.png` is missing or older than the user's "Done", say "not saved" and re-print the link. Never answer from an older image.
3. Answer in text, brief. Say what you read an arrow or shape to mean when it is ambiguous. Do not modify any file.

## Facts

- Canvas tool: `~/work/global/annotate/` (tldraw), localhost only, one server and port per repo, `data/` keyed to this repo.
- Backdrop is locked and shown at 100%, pinned top-left; the user pans.
- If the tool is broken, say so and expect a pasted screenshot.
