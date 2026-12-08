---
name: design-loop
description: Direct edit loop for how the Learning Journal looks. On every call it builds and prints the canvas: pre-space over the live 280 x 380 floor. Use when the user invokes /design-loop, says "Done" after annotating the canvas, pastes an annotated screenshot of the site, or asks for a visual change.
triggers:
  - user
  - model
---

# design-loop

The user's annotation in → site edited → one short reply ending with the canvas link. Nothing else.

**Default on every call:** if there is no annotation yet, build the canvas (step 5) and reply with the link. The canvas is always the pre-space stack, never the bare floor.

## The loop (same in every repo)

**Budget:** at most 800 tokens per iteration (owner rule). One edit, one render, one look. No trial-and-error renders, no whole-file reads, no repeated full-proof runs. Name the one change and its one or two files first; if it would go over, stop and ask.

1. **Spec.** On "Done", the whole spec for the round is `annotated.png` (their drawing over the image) plus `notes.txt` (exact text of every note, with x,y in page px), read only from the data folder `annotate.sh` printed in step 5, never from `~/work/global/annotate/data/` directly. Read both. Prefer `notes.txt` for wording and the PNG for what each mark points at. If `annotated.png` is missing or stale, say "not saved" and re-print the link; never act on an older image. A pasted screenshot or one line of direction is also a full spec.
2. **Edit** in place. Marks on the pre-space (top half) edit `prespace.html` (slot sizes, `tf`, `HS`/`BS`); marks on the floor (bottom half) edit the real site. No changelog, no status labels, no "ok" gates. Trust the annotation over the prose. Visual only.
3. **Look** (silent): render, view the PNG, fix what you broke. Never post it or mention it.
4. **Gate** (silent): run the proofs that cover what you touched; fix red before replying.
5. **Canvas:** copy `.claude/skills/design-loop/prespace.html` to `public/wireframe.html`, run `node .claude/skills/design-loop/shot.mjs /wireframe.html 280 760 <out.png> 2`, view the PNG and fix it, then `rm -f public/wireframe.html dist/wireframe.html` (`rm` is granted for this) and run `~/work/global/annotate/annotate.sh <out.png>`. It prints the link and this repo's data folder; keep both (step 1 reads from that folder). Never set `ANNOTATE_PORT` by hand. Put `out.png` in the scratchpad, never in the repo.
6. **Reply:** a couple of terse lines naming what changed (slot shares that moved, what broke a minimum), then the link as the last line and the only link. Questions: max 2, only if truly blocked.

The user opens the link, draws and dictates, presses Ctrl+S and says "Done". The canvas is one 280 x 760 image at 100% zoom (one image px per screen px), pinned top-left like a sidebar, the rest of the canvas empty for drawing. Top: the pre-space. Bottom: the live 280 x 380 floor (the smallest screen the site supports; solve it and every larger size gets easier); check desktop with `shot.mjs / 1280 800`. If the tool is broken, say so and expect a pasted screenshot.

Canvas port and data: `annotate.sh` keys one server, one port (47000 to 47999) and one data folder to this repo's git toplevel. Two sessions in the same repo still share them: read `annotated.png` right after "Done" and check its time.

## Pre-space

The floor divided between the components of distinct visual identity. Components never change identity; only slot sizes and ratios do. The owner judges proportions by eye, the design is iterated here first, then the real render is fitted to it.

- **Draw.** Each slot is the component's real shape in a flat colour with a dark 1px edge. Inside it only a percent (share of the whole floor, pixels counted in DOM order, in the slot's widest part). A leader line runs right to the slot's name. Unclaimed floor stays white. No table, legend, bar or ratio text.
- **Underneath.** The unchanged live floor, with no slot edges drawn over it. The dark edges on the pre-space above are what show whether a slot traces a real shape.
- **Needs, then the whole.** First give every slot its own `need` in `prespace.html` (least width to look good alone, from its own constraint: stair step rise 4px, three star halos across the window, the moon's ring, text that fits without clipping). Then reconcile against the floor's budget (width: strip + 12px gap + text column + 16px margin; height: text block + gap): every slot gets at least its need, slack goes where the owner marks, and no slot is grown by taking another below its need. The report flags any slot under its need as "too small". Foreground slots sit 1.3x or more apart, or tie.
- **Cramp report (the gate).** `prespace.html` measures every slot on its own, before any single-owner resolve, and draws red rings plus a numbered list for: overlap of unrelated slots; a clear gap under `GAP` (12px: unrelated things must sit farther apart than the lines inside a text block); text slots against the ground (Sweep, Moon support) the same way; and the river-label lane (the drift path from 8% to 58% of its length, the part the floor CSS keeps visible, widest label) crossing a text slot or a cave. Moon and Title may touch. Green "0 cramped" is the only pass. Fix red by slot size and position first; if only the structure can fix it (the label lane), say so and name it as the one decision. Never hide or drop the report to simplify the picture. Shares alone never prove a layout: area says nothing about the room around a slot.
- **State.** `prespace.html` holds everything (slots, scales, `HS`/`BS`). Edit it, never rebuild it from scratch. Heading and body slots are measured on the text itself at `HS`/`BS` px.
- **Free.** Pre-space is an image: resize or move any slot, ignoring `REFINED` and D1. D1 applies only when fitting the real art; then STOP and ask the owner to add the layer to `REFINED`.
- **Fit.** When the owner approves the slots, fit the real design in one round, sizes as fractions of width and height so 280 x 380 carries to every size; then gate.
- **Taste.** A slot that breaks a rigid rule (labels 12px, body 16px, glyph widths) is flagged with the rule and the owner decides. Split, lines shown and balance are theirs; do not present them as forced.

## Project binding (rewrite this block when copying to another repo)

**Slots** are the `CH` list at the top of `prespace.html`. This repo has no scene layers and no `.Category__item` yet, so that list is unchanged until the page has them.

**Eyes.** `node .claude/skills/design-loop/shot.mjs [path=/] [width=280] [height=380] [out.png] [scale=1]` serves `public/` as-is (no build), on a throwaway local port, renders with device-metrics emulation, and prints the PNG path (default in the system temp dir, never in the repo). `/` is the mobile landing. The canvas needs `scale` 2. Run the eyes command before `annotate.sh`.

**Where a look lives.** The floor is `public/index.html`. Saved stills are `design/`, byte for byte; do not redraw them.

**Gate.** No proofs in this repo. The cramp report is the gate once slots map to real elements.

**Self-check.** Compare the floor to `design/mobile-portrait/01-landing/01-landing.png`.

**Look.** Black field, white field, cream seam (`#f5e6c8`), amber (`#ffb000`) type and the I orb. No new palette.

## Copy to another repo (exact reproduction)

Two parts must both match: the files in the repo, and the canvas tool outside it.

**A. Files in the repo.** Copy `SKILL.md`, `prespace.html` and `shot.mjs` to `.claude/skills/design-loop/`.
1. `SKILL.md`: keep "The loop" and "Pre-space" word for word. Rewrite only "Project binding" and the `description:` line. `prespace.html`: replace its `CH` list and the heading/body selectors (`.Category__item`) for the target repo. It assumes each scene layer is its own `<svg class="… Name">`, a stylesheet at `/css/site.css`, fonts at `/fonts/*.woff2`, and a `public/` folder copied as is into the served output; if not, adapt and say so.
2. `shot.mjs`: dependency-free (needs Node 22+ for global `fetch` and `WebSocket`, and `google-chrome` on PATH). Its only repo-specific part is the build step (`src/build.mjs`, folder `dist/`, `BASE_PATH`): swap it for the target repo's build that produces static files, or point `dist` at its output. Do not change these three facts:
   - The viewport is set by CDP `Emulation.setDeviceMetricsOverride { width, height, deviceScaleFactor: scale, mobile: true }`, never by `--window-size`. Headless Chrome will not make a window narrower than about 500px, so a window-sized shot is silently laid out wider than 280 and differs from DevTools.
   - Default size is the floor, 280 x 380.
   - The canvas call is `shot.mjs /wireframe.html 280 760 <out.png> 2`, a 560 x 1520 PNG (pre-space over floor). `shot.mjs / 280 380 <out.png> 2` is the bare floor, 560 x 760.

**B. Canvas tool outside the repo** (`~/work/global/annotate/`, once per machine, localhost only). `annotate.sh <png>` loads the PNG and prints `data: <folder>` then the link; the port and folder are keyed per repo (`ANNOTATE_PORT` and `ANNOTATE_DATA` are read by `server.mjs`, `render.mjs` and `extras.mjs`; `annotate.sh` sets them from the git toplevel). The owner presses Ctrl+S and says "Done"; the spec is then `annotated.png` plus `notes.txt` in that folder (note coordinates are page CSS px). It must behave like this in `src/main.jsx`, function `loadBackdrop`:
   - The image is shown at `naturalWidth / 2` x `naturalHeight / 2`, so one canvas unit is one page CSS px.
   - After the locked backdrop shape is created at (0, 0): `editor.setCamera({ x: 16, y: 56, z: 1 }, { immediate: true })`. That is 100% zoom, pinned top-left like a sidebar, the rest of the canvas empty for drawing. Never `zoomToFit`: it scales the render about 2x and no longer matches DevTools.
   - Check: `grep -n "setCamera" ~/work/global/annotate/src/main.jsx` finds it and `grep -c zoomToFit` prints 0. If not, apply it and ask the owner to run `cd ~/work/global/annotate && npx vite build` (`annotate.sh` builds only when `dist/` is missing). If the tool does not exist on the machine, STOP and tell the owner.

**C. Permissions.** If the repo restricts commands, allow `~/work/global/annotate/annotate.sh <png>` and `node .claude/skills/design-loop/shot.mjs` for this skill only. Nothing else to install.

**D. Verify the copy.** Run step 5 of the loop; the PNG must be 560 x 1520. Open the link: the image must sit top-left at 280 x 760 screen px, the floor half the same as DevTools responsive mode at 280 x 380 with DPR 2, the same as DevTools responsive mode at 280 x 380 with DPR 2.
