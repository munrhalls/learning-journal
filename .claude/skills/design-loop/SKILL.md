---
name: design-loop
description: Direct edit loop for how the Learning Journal looks. One cumulative canvas per design target (mobile-portrait first, then mobile-landscape, tablet-portrait, tablet-landscape, desktop-portrait, desktop-landscape), each with its own URL. On every call it builds and prints the canvas link of the target in play. Use when the user invokes /design-loop, says "Done" after annotating the canvas, pastes an annotated screenshot of the site, or asks for a visual change.
triggers:
  - user
  - model
---

# design-loop

The user's annotation in → site edited → one short reply ending with the canvas link of the target in play. Nothing else.

**Default on every call:** if there is no annotation yet, build the canvas of the target in play (step 5) and reply with its link. With no target named and none in play, the target is `mobile-portrait`, link `/mobile-portrait`.

This is the installed copy of the universal procedure (`~/work/referenceable-skills/my own/design-loop.md`). "Targets", "The loop", "Canvas" and "Pre-space" are word for word from it; "Project binding" at the end is this repo's own. Change the procedure in the universal file first, then back-port it here. To start another repo, follow "Start in a new repo" in the universal file.

## Targets

A target is one thematic device size and mode with its own cumulative canvas and its own URL: `http://localhost:<port>/<target>`.

- **Order.** Default: `mobile-portrait`, `mobile-landscape`, `tablet-portrait`, `tablet-landscape`, and so on (the binding's list is the order). Each is finished, as far as the owner takes it, before the next is started. The binding may add more.
- **Name.** Lowercase `a-z`, `0-9`, `-`, and not `assets`, `health`, `save`, `notes` or `src` (the server reserves them).
- **Own everything.** Each target has its own canvas page (`<dir>/canvases/<target>.html`), its own `annotated.png` and `notes.txt` (in `<data>/<target>/`), and its own link. "Done" on one never touches another.
- **Target in play.** The one the owner names ("tablet landscape", `/tablet-landscape`); else the target of the last link printed in this session; else the first in the binding.
- **New target.** A new canvas file, a new binding entry (canvas size, frame size, page prefix), the next position in the order. Never retrofit a target into another's file.
- **Bare `/`** lists the targets that have a canvas. It is never the link you reply with.

(`<dir>` here is `.claude/skills/design-loop`.)

## The loop

**Budget:** at most 800 tokens per iteration (owner rule). One edit, one render, one look. No trial-and-error renders, no whole-file reads, no repeated full-proof runs. Name the one change and its one or two files first; if it would go over, stop and ask.

1. **Spec.** On "Done", the whole spec for the round is `annotated.png` (their drawing over the image) plus `notes.txt` (exact text of every note, with x,y in page px), read only from the data folder `annotate.sh` printed in step 5 (it ends in `/<target>`), never from the annotate data directory by guessing a folder. Read both. Prefer `notes.txt` for wording and the PNG for what each mark points at. If `annotated.png` is missing or stale, say "not saved" and re-print the link; never act on an older image. A pasted screenshot or one line of direction is also a full spec; the target is the one in play.
2. **Edit** in place. A mark on a frame edits the real page behind that frame. A mark on a pre-space (only if the target's canvas has one) edits the pre-space state file (slot sizes, scales, heading and body px). No changelog, no status labels, no "ok" gates. Trust the annotation over the prose. Visual only.
3. **Look** (silent): render, view the PNG, fix what you broke. Never post it or mention it.
4. **Gate** (silent): run the proofs the binding names for what you touched, then the "Gate checks" below; fix red before replying. If the binding names no proof, the cramp report is the gate, and only once slots map to real elements.
5. **Canvas:** copy the target's canvas page to the temporary page the binding names, inside the directory the shot server actually serves. Run the shot on that page at the target's canvas size (from the binding; css px; grow the height if frames were added), scale 2. View the PNG. A blank canvas is a broken binding: say which frame, slot or fetch missed, and stop. Do not read the painter to explain it. Then delete the temporary page (the binding names every copy) and run `~/work/global/annotate/annotate.sh <png> <target>`. It prints `data: <folder>` and the link `http://localhost:<port>/<target>`; keep both (step 1 reads from that folder). Never set the annotate port by hand. Put the PNG outside the repo.
6. **Reply:** a couple of terse lines naming what changed (what moved, what broke a minimum), then the target's link as the last line and the only link. Questions: max 2, only if truly blocked.

The user opens the link, draws and dictates, presses Ctrl+S and says "Done". The canvas is one image at 100% zoom (one image px per screen px), pinned top-left like a sidebar, the rest of the canvas empty for drawing; a large target's canvas is bigger than the screen and the owner pans. If the tool is broken, say so and expect a pasted screenshot.

Canvas port and data: the annotate script keys one server, one port in the range it owns (47000 to 47999), and one data folder to this repo's git toplevel; each target is a subfolder of that data folder. Two sessions in the same repo still share them: read `annotated.png` right after "Done" and check its time.

## Gate checks

Step 4, every iteration, every repo. Each is yes/no; fix any "no" before replying. Source: the universal procedure, `~/work/referenceable-skills/my own/design-loop.md`; change it there first.

1. **Relate.** When something is judged "a bit too much or too little", or you add an element, name the neighbour it relates to (the nearest same-kind element, else the one its role ties it to), derive each attribute as a ratio of it, set it there, and check it is within about 1.2×. Attributes you weren't told to change equal the neighbour's.
2. **Gaps.** For each element you place or move, measure its smallest gap to the nearest element, line or edge on each side; move it if any gap is smaller than the gaps between the other elements, or if opposite sides differ by more than 2×.
3. **Dependents.** After editing an element, recompute everything attached to it (heads, labels, clips, aim points) from the new numbers, and diff to confirm only the intended elements changed.
4. **Literal.** Check the result against every explicit instruction, including answers to your questions; if one can't be met well, build it at its best fit, never a substitute.
5. **Holistic.** In this order: (1) **Whole.** State the space (device size, aspect ratio, portrait or landscape) and read the whole screen's hierarchy, balance and whitespace. (2) **Scope.** Pick one target or one layer (one factor across the screen, such as relative sizes) and name it. (3) **Relate.** Set each of its values relative to its neighbours (inheriting their stroke, curve, ends, colour, radius), its surrounding whitespace, and the whole, including the screen edges. Compare each value to that source's number. A value related to none of them is invented, so fix it. Checks 1 to 3 are how. Then re-read the whole: a fix judged only locally fails.
6. **Builder notes.** Put builder notes (motion, behaviour) on the canvas, each marked "build note", linked by a leader line to one named target, complete without other notes. On approval, copy each into the design-reference folder beside its screen, naming the screen file and element.


## Canvas

One cumulative page per target. Every screen of that target is a labelled frame (a live page of the site in an iframe, at the smallest size that target supports), laid out in thematic columns: one theme per column, the numbered frames of that theme running down it, a bold theme heading above, a short numbered caption under each frame. Add frames, never remove one; add a screen to the end of its theme's column, or open a new column for a new theme. The binding gives the frame size and the page file names for the target. A target whose pages do not exist yet has an empty canvas: white page, nothing else.

## Pre-space (optional, per target)

Used when the binding lists slots for a target and the owner asks to judge proportions. The canvas then carries the pre-space over the live frame. If the binding lists no slots, skip this section; do not keep a list from another site.

The frame divided between the components of distinct visual identity. Components never change identity; only slot sizes and ratios do. The owner judges proportions by eye, the design is iterated here first, then the real render is fitted to it.

- **Draw.** Each slot is the component's real shape in a flat colour with a dark 1px edge. Inside it only a percent (share of the whole frame, pixels counted in DOM order, in the slot's widest part). A leader line runs right to the slot's name. Unclaimed frame stays white. No table, legend, bar or ratio text.
- **Underneath.** The unchanged live frame, with no slot edges drawn over it. The dark edges on the pre-space above are what show whether a slot traces a real shape.
- **Needs, then the whole.** First give every slot its own `need` (least width to look good alone, from its own constraint, written next to the number: a minimum stroke, a count of repeated marks that must stay apart, a ring that must stay round, text that must fit without clipping). Then reconcile against the frame's budget, which the binding states in width and height. Every slot gets at least its need, slack goes where the owner marks, and no slot is grown by taking another below its need. The report flags any slot under its need as "too small". Foreground slots sit 1.3x or more apart, or tie.
- **Cramp report (the gate).** The pre-space measures every slot on its own, before any single-owner resolve, and draws red rings plus a numbered list for: overlap of unrelated slots; a clear gap under `GAP` (unrelated things must sit farther apart than the lines inside a text block; the binding sets the px); a text slot against a ground slot; and, only when the binding defines one, the label lane (the drift path along the fraction of its length that the frame keeps visible, widest label) crossing a text slot or a slot the binding marks as a cave. Pairs the binding lists as allowed to touch are not overlaps. Green "0 cramped" is the only pass. Fix red by slot size and position first; if only the structure can fix it (the label lane), say so and name it as the one decision. Never hide or drop the report to simplify the picture. Shares alone never prove a layout: area says nothing about the room around a slot.
- **State.** The pre-space state file holds everything (slots, scales, heading and body px). Edit it, never rebuild it from scratch. Heading and body slots are measured on the text itself at those px sizes.
- **Free.** Pre-space is an image: resize or move any slot. A rule that freezes a layer applies only when fitting the real art, and only if the binding names that rule; then STOP and ask the owner to add the layer there.
- **Fit.** When the owner approves the slots, fit the real design in one round, sizes as fractions of width and height so the frame size carries to every size; then gate.
- **Taste.** A slot that breaks a rigid rule from the binding (a type size, a glyph width) is flagged with the rule and the owner decides. Split, lines shown and balance are theirs; do not present them as forced.
- **Misses paint.** Resolving a slot reads only the elements and the stylesheet URLs recorded in the binding, or the URLs the live page itself loaded. A missing element or a failed fetch is a drawn miss with the slot name. The other slots still paint. The script must not throw. A blank top is a failed install, not a layout.

## Shot

Dependency-free (Node 22+ for global `fetch` and `WebSocket`, and `google-chrome` on PATH). Facts that do not change:

- Usage: `node .claude/skills/design-loop/shot.mjs <page-path> <width> <height> <out.png> <scale>`. It serves `public/` as is (no build) on a throwaway local port and prints the PNG path.
- The viewport is set by CDP `Emulation.setDeviceMetricsOverride { width, height, deviceScaleFactor: scale, mobile: true }`, never by `--window-size`. Headless Chrome will not make a window narrower than about 500px, so a window-sized shot is silently laid out wider than the frame and differs from DevTools.
- The canvas call is the target's canvas size from the binding at scale 2. A canvas of W x H css px gives a PNG of 2W x 2H.
- A single page is shot at its frame size, scale 2, for a quick look at one screen.

Run the shot before the annotate script.

## Canvas tool

Once per machine, localhost only, outside every repo: `~/work/global/annotate/`. `annotate.sh <png> [target]` loads the PNG and prints `data: <folder>` then the link. This loop always passes a target: its own canvas at `/<target>`, own `annotated.png` and `notes.txt` in `<data>/<target>/`. The owner presses Ctrl+S and says "Done"; the spec is then `annotated.png` plus `notes.txt` in that folder (note coordinates are page CSS px). The backdrop is shown at `naturalWidth / 2` x `naturalHeight / 2` (one canvas unit is one page CSS px), with the camera set to `{ x: 16, y: 56, z: 1 }` immediately after the locked backdrop shape is created. Never fit-to-zoom. Check: `grep -n "setCamera" ~/work/global/annotate/src/main.jsx` finds it and `grep -c zoomToFit` prints 0; if the camera setup is missing, say so and stop. If this repo restricts commands, allow `~/work/global/annotate/annotate.sh` and `node .claude/skills/design-loop/shot.mjs` for this loop only.

## Project binding (this repo only)

**Dir.** `.claude/skills/design-loop/`. Canvas pages: `canvases/<target>.html`.

**Targets (in order).** Canvas sizes are css px and grow with frames. Frame sizes are what each canvas file sets on its iframes.

| target | canvas | frame | page prefix | pages |
|---|---|---|---|---|
| `mobile-portrait` | 4100x2460 | 280x380 (the Fit column also holds 360-420 wide phone frames) | none | `/`, `topic.html`, `entry.html`, `journal.html`, `search.html`, ... |
| `mobile-landscape` | 3200x1670 | 380x280 | `land-` | `land-index.html`, ... |
| `tablet-portrait` | 5120x5070 | 600x960 | `tab-` | `tab-index.html`, ... |
| `tablet-landscape` | 8000x2640 | 960x600 | `tabl-` | `tabl-index.html`, ... |
| `desktop-portrait` | 6080x5340 | 720x1280 | `desk-` | `desk-index.html`, ... |
| `desktop-landscape` | 10560x3120 | 1280x720 | `deskl-` | `deskl-index.html`, ... |
| `large-desktop` | 8000x2440 | 1920x1080 (canvas shows each frame at half size, 960x540) | `deskxl-` | `deskxl-index.html`, ... |
| `overview` | 6440x1400 | each size's own frame, real size (280x380 up to 1920x1080) | none | the landing page of every target, only: `/`, `land-index.html`, `tab-index.html`, `tabl-index.html`, `desk-index.html`, `deskl-index.html`, `deskxl-index.html`. Not a design target: no pages of its own, it only mirrors the other seven's landings |

**Pages.** `public/` is served as is; no build. The floor of the site is `public/index.html`. A new screen is a new page in `public/` with the target's prefix, plus a frame at the end of its theme's column in that target's canvas file.

**Temporary page.** `public/wireframe.html`. After the shot: `rm -f public/wireframe.html dist/wireframe.html`.

**Slots.** None. This repo has no scene layers and no `.Category__item` yet. `prespace.html` is the reference painter and its `CH` list still holds slots from another site: empty it before using the pre-space. It hard-codes a 280 x 380 frame.

**Gate.** No proofs in this repo. The cramp report is the gate once slots map to real elements.

**Design reference.** `design/<target>/README.md`, one section per screen folder. An approved screen gets its still, a bullet, and its build notes there.

**Source of truth.** `mobile-portrait` is the source of truth for every design. A change approved there is carried to the other six sizes (landing art first, with `design/mobile-portrait/veins-generator/veins.mjs` and `orbs.mjs`, which read each page's own line and circle sizes), saved as the next still in each size's `01-landing`, and noted in each README.

**Saved stills.** `design/<target>/`, byte for byte; do not redraw them. Self-check the mobile-portrait landing against `design/mobile-portrait/01-landing/10-landing-beige-topics.png` (`01-landing.png` is the original, kept as history).

**Desktop check.** The `desktop-portrait`, `desktop-landscape` and `large-desktop` targets. No other larger shot size.

**Look.** Black field, white field, cream seam (`#f5e6c8`). The landing's type, topic markers and I orb are cream too; the inner screens keep amber (`#ffb000`) until carried over. No new palette.

**Verify.** Run step 5 for `mobile-portrait`: the PNG is 8200 x 4920 (canvas 4100 x 2460, scale 2). Open `/mobile-portrait`, and `/` lists every target that has a canvas.
