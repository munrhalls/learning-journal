# Mobile portrait: design reference

Each PNG is one screen at 280 x 380 CSS px, exported at 2x (560 x 760 px). 280 x 380 is the smallest screen the site supports; larger sizes scale from it.
`index.png` shows every screen on one sheet (the cumulative canvas, 4100 x 2460 css px at 2x), one column per theme.

**Source of truth.** This folder is the source of truth for every design: the other six sizes carry it over and only change what their size forces (layout, type size, line and circle widths). The current landing is `01-landing/10-landing-beige-topics.png`; when it changes, the other sizes follow.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette. On the landing the type, topic markers and the I circle are cream `#f5e6c8` too (see `01-landing/10-landing-beige-topics.png`); the inner screens keep amber until they are carried over.
Titles in the screens are placeholders; text in the reading screens is lorem ipsum.

## Rules that hold on every inner screen
- Top bar: quiet back ("‹" plus the parent's name) on the left; magnifier (search) on the far right. The entry screen also has a home icon beside the magnifier.
- The large bold title sits under the bar and is the top of the hierarchy. The bar is small and muted.
- Back is one level up. Home returns to the landing from any depth.
- Titles wrap to 2 lines in lists, then end with "...". In the entry itself the title wraps in full and is never cut.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".

## 01-landing
- `01-landing.png`: the mobile landing. Topics on the black side, dated journal entries on the white side, cream divider with the consolidate / decide arrows and the I / AI circles.
- `02-landing-tap-target.png`: a whole topic row is one tap target. Tapping the text or the arrow does the same thing.
- `03-landing-journey.png`: the approved landing with the Journey corner. A black cosmos wedge sits under the seam end, bounded by the seam and a hand-flowed cream branch. A narrow white vertical sinusoid strip carries the word "Journey" in small black bold letters. The "decide" arrow is lifted and aims at the L of "Learning journal". The dated list and the "Learning journal" row are centred in the white space. This replaces `01-landing.png` as the landing to build.
  - **BUILD NOTE (not part of the design)**
    - **Target:** the 46 white star dots inside the black wedge of `03-landing-journey.png` (`<g id="stars">` in `public/index.html`).
    - **Motion:** the stars move up, in a 3D parallax effect.
    - **Layers:** far r 0.6, opacity .55, slowest (20 dots); mid r 0.8, opacity .8, medium (17); near r 1.05, opacity 1, fastest (9). Speed grows with size.
    - **Wrap:** a star leaving the top re-enters at the bottom. Clip to the wedge.
    - **Still:** the strip and its letters do not move; stars pass behind them.
    - **Keep:** no star touches the strip, the cream lines or the frame edge; no clumps.
    - **Other:** a faint twinkle is allowed; with reduced motion, show the still.
- `04-landing-lessons.png`: the approved landing with the Lessons horn added top-right, echoing the Journey corner. A black cosmos wedge branches from the seam on the white side and widens to the right frame edge, bounded by two hand-flowed cream lines. Inside it a white stripe carries the word "Lessons" in small black bold letters. The stripe is the middle half of the wedge, so both its edges follow the cream lines' wobble; it is narrow at the left tip and about 48 wide at the frame edge, and fades to nothing at both ends with fine bristle lines that converge on the tip at the left and flare out at the right. The word sits on the stripe's centreline, 2 px above the middle. The arrow stays where it was; the wedge sits over its tail. This replaces `03-landing-journey.png` as the landing to build, and is the default mobile design. More refinements are expected, and the other device sizes follow after them.
- `05-landing-arrows.png`: the approved landing with both arrows redrawn. Each arrow is a thick curved shaft (16.25 px, about 2.5x the cream divider) that passes under the divider and changes colour there: "consolidate" is black on the white side with a clean white head on the black side; "decide" is the mirror, white on the black side with a clean black head on the white side. The word sits inside the shaft, centred and following the curve, 8.2 px bold (white for consolidate, black for decide). The long tail dissolves into eight strips that fade at different lengths and is cut straight; the head is clean. The head is 2x the shaft wide on consolidate and 1.7x on decide (narrower to clear the Journey corner), and its tip is 0.66x its base width away from the base. The shaft overlaps the head so no seam line shows. The consolidate tail ends above the Lessons horn, and the decide arrow sits about 16 px up and right along the divider so its head clears the Journey corner. This replaces `04-landing-lessons.png` as the landing to build. Other device sizes wait until the owner says the refinements are done.
- `06-landing-arrows-rounded.png`: the approved landing with rounded arrowheads. Same arrows as `05-landing-arrows.png`, but each head has soft corners so it echoes the slightly hand-flowed cream divider while the arrow itself stays clean. The two barb corners are rounded with radius 3.25 (the divider's end radius); the tip is rounded 25% less (radius 2.44) so it stays pointed. The head is shortened by about 0.6 px to keep its length. This replaces `05-landing-arrows.png` as the landing to build, and the other device sizes follow it.
- `07-landing-veins.png`: the approved landing with the vein look on every cream divider line (the seam, the Journey branch and both Lessons lines). The 6.5 px cream core stays. Outside it, 8 fine strands run along each side, thinner and fainter the farther out (cream on the black side, a deeper beige `#e2cd9f` on the white side), each fading in and out along its length. Inside it, the flat beige middle carries a gentle luminous ridge (about 1.5 to 3.2 px, brighter where it glints) and a few fibres. Generated by `veins-generator/veins.mjs` (the block between the `<!-- veins -->` markers in `public/index.html`).
  - **BUILD NOTE (not part of the design)**
    - **Target:** the ridge links in the second `<g>` of the `<!-- veins -->` block of `public/index.html`, drawn in `07-landing-veins.png` along the middle of the cream divider lines.
    - **Motion:** the glints shimmer slowly. Each 8 px link of the ridge eases its opacity between its still value and about 40% of it and back, 3 to 6 s a cycle, every link out of phase, so light seems to drift along the line. The ridge widths do not move.
    - **Keep:** gentle, never a blink; neighbouring links stay close in brightness; the 6.5 px core and the strands outside it do not move.
    - **Reduced motion:** show the still.
- `08-landing-orb-halos.png`: the approved landing with a soft halo around the I and AI circles: 7 thin lines per circle, each an exact circular arc concentric with its circle, leaving its side like ripples (the I ripples left in amber `#ffb000`, the AI right in cream `#f5e6c8`). The nearest line is thickest (0.85 px) and brightest, each farther one thinner (down to 0.45 px), fainter and slightly less tall (from 112 to 80 degrees of arc, always centred on the circle's horizontal axis); every line fades out toward its ends. The halo reaches about 14 px past the circle, 2 px between lines. Opacity is about 58% of the divider veins (the 50% asked for, raised 15%). Generated by `veins-generator/orbs.mjs` (the block between the `<!-- orb-veins -->` markers in `public/index.html`).
  - **BUILD NOTE (not part of the design)**
    - **Target:** the 14 arcs in the `<!-- orb-veins -->` block of `public/index.html`, drawn under the I and AI circles in `08-landing-orb-halos.png`.
    - **Motion:** optional. Each line eases between its still opacity and about 70% of it, 5 to 8 s a cycle, out of phase, the outer lines lagging the inner ones so the ripple seems to travel outward.
    - **Keep:** the arcs stay exact circles, never nearer than 14 px to a row or a dated title; never brighter than the circles. Reduced motion: show the still.

- `09-landing-time-lens.png`: the mobile-portrait design until `10-landing-beige-topics.png`. The approved landing with the overlap of the I and AI circles turned into the "time" lens: black, with 12 tiny stars and a miniature white sinusoid strip (a small Journey strip) running tip to tip through its middle, carrying the word TIME in capitals, 3 px bold type, spaced evenly down the strip's centre line (T high, E low). The strip is a gentle sinusoid of one and a half periods, its ends 2 px (10% of the lens width) off the lens tips in opposite directions, so it empties into both tips like a river mouth; at both ends it fades like the Lessons stripe, gently (to 12% opacity over the last 30%, plus 10 fine bristle lines per end). Generated by `veins-generator/timelens.mjs` (the block between the `<!-- time-lens -->` markers in `public/index.html`). The I, the lens and the AI are now three targets; tapping the section enlarges it first (`09-orbs/04-orbs-tapped.png`).
  - **BUILD NOTE (not part of the design)**
    - **Target:** the stars in `<g id="stars3">` inside the `<!-- time-lens -->` block of `public/index.html`, in the lens of `09-landing-time-lens.png`.
    - **Motion:** the stars drift up in parallax like the Journey stars, at 60% of their speed. The strip and its letters stay still.
    - **Keep:** no star touches the strip, the lens edge or a letter; reduced motion: show the still.
- `10-landing-beige-topics.png`: **the mobile-portrait design, and the source of truth for every other design.** The `09` landing with: the heading renamed "Consolidations"; the topic list cut to four rows (Learning to learn, Returns on time investment, Systems & Processes, AI) at one even row spacing, so it reads as one group; the amber type, topic markers and I circle (with its halo) now the cream of the divider, `#f5e6c8`; each topic marker is a thin curved arrow pointing left, replacing the rounded-square chevron; the journal dates and titles are lorem ipsum (design, not content); the "Learning journal" icon is a circle instead of a rounded square. The topic type is 12 px here so the longest label stays clear of the seam.
## 02-consolidations
- `01-topic-entries.png`: after tapping a topic. Numbered entries, newest first. Numbers are stable; entries are never revised, so there is no "updated" date.
- `02-topic-entries-long-titles.png`: long titles wrap to 2 lines, then "...". The number stays at the top of its row.
- `03-entry-reading.png`: an entry. Number and title, published date, cream body text, white subheads for each section.
- `04-entry-reading-end.png`: the end of an entry. "Newer" and "Older" rows (44px tall) lead to the neighbouring entries.
- `05-entry-reading-long-title.png`: a long title wraps in full and pushes the rest down.

## 03-search
- `01-search-empty.png`: search field and a one-line hint.
- `02-search-results.png`: consolidations and journal entries in one list. Each row has a label (type and topic or date), the title in amber, and a one-line snippet with the match in bold white.
- `03-search-results-long-titles.png`: titles wrap to 2 lines, then "...".

## 04-learning-journal
- `01-months.png`: after tapping Learning journal. Newest month open by default, older months collapsed with their entry counts.
- `02-month-long-scrolled.png`: a month with many entries (25). The month row stays pinned and carries "all months".
- `03-month-long-end.png`: the end of that list. The other months follow so readers can find them.
- `04-all-months.png`: after tapping "all months". The open month collapses and every month is a row. Tapping a month opens it and closes the others.

## 05-journal-entry
- `01-entry-reading.png`: a journal entry on the white field: large black title, date only (no number), body text and bold subheads, with the small bar (back to Learning journal, home, search).

## 06-tap-map
Reference for the builder, not a design to build. Every clickable on the landing, numbered by priority.
- `01-landing-tap-map.png`: the landing (with the vein look on the divider lines) with a dashed blue hit area on each clickable and its priority number. 1 = the titles (topic rows, the three dated journal rows and the "Learning journal" row; their screens are `02-consolidations`, `05-journal-entry` and `04-learning-journal`). 2 = consolidate arrow, 3 = decide arrow, 4 = Lessons horn, 5 = Journey corner, 6 = the I / Time / AI section (one stadium-shaped hit area; a tap enlarges it, and only then do its three targets open their own screens, `09-orbs/04-orbs-tapped.png`). Because the section enlarges first, the old 32 px I hit area is no longer a problem: each of the three targets becomes 48 px wide. The "Evolving consolidations" heading is not clickable.
- `02-pressed-state.png`: the pressed look. On black: a dashed cream outline on a dark amber fill. On white: a cream fill at 50%.

### Rules that hold on every click screen
- **Field** follows where the arrow head points: consolidate lands on black, decide on white. The Lessons and Journey wedges are black cosmos, so both land on black. The I orb sits on the black side (black), the time lens is black cosmos (black), the AI orb on the white side (white).
- **Bar and title:** the same as every inner screen: quiet "Home" and magnifier, a 20 px bold title, a cream hairline under it, the same row pattern.
- **Colour:** amber text is tappable on black; bold black text is tappable on white.
- **Back** returns to the landing.
- **Text** on these screens is placeholder until the owner supplies the real content.

## 07-arrows
- `01-consolidations.png`: after tapping the consolidate arrow. Black field. Every consolidation across all topics, newest first. Each row has a muted line (topic and date) and the amber title with its stable number. Tapping a row opens that entry (`02-consolidations/03-entry-reading.png`).
- `02-decisions.png`: after tapping the decide arrow. White field. Decisions, newest first. Each row has a muted date, a bold black title and a one-line grey reason cut with "...". Tapping a row opens it as a reading screen like `05-journal-entry`.

## 08-corners
- `01-lessons.png`: after tapping the Lessons horn. Black field. Each lesson is a short amber sentence (wraps to 2 lines) with a muted "from topic, entry number" line. Tapping a lesson opens its source entry.
- `02-journey.png`: after tapping the Journey corner. Black field. A white hand-flowed vertical strip echoes the Journey corner's strip; amber dots on it mark dated milestones. The date is muted, the title amber, to the right of its dot. Tapping a milestone opens its entry.

## 09-orbs
- `01-about-me.png`: after tapping the I orb. Black field. An amber orb with the I, beside the title "About me", a cream hairline, cream body text and white bold subheads.
- `02-about-ai.png`: after tapping the AI orb. White field. A cream orb with "AI" beside the title "About AI", then black body text and black bold subheads.
- `03-time.png`: after tapping the lens (TIME) in the enlarged section. Black field, built like `08-corners/02-journey.png`: title "Time", a cream hairline, the same white hand-flowed vertical strip with amber dots marking dated moments; the date muted, the title amber. Titles are placeholders until the owner says what a Time entry is.
- `04-orbs-tapped.png`: the landing right after tapping the I / Time / AI section. The rest of the landing dims under a black scrim at 80% and the section enlarges 2.4x about its own centre, so the I (about me, `01-about-me.png`), the TIME lens (`03-time.png`) and the AI (about AI, `02-about-ai.png`) are each a 48 px target.
  - **BUILD NOTE (not part of the design)**
    - **Target:** the I / Time / AI section of the landing (the two circles and the lens where they overlap), enlarged in `04-orbs-tapped.png` (`public/landing-orbs-open.html` is the reference page).
    - **Tap:** a tap anywhere on the section enlarges it about its own centre, scale 1 to 2.4 in 200 ms ease-out, while the rest of the landing dims to a black scrim at 80%. A tap on one of the three targets opens its screen. A tap outside the section, or Back, shrinks it back in 160 ms.
    - **Keep:** never enlarge past the frame edges; the lens and the strip stay centred on the circles' overlap; reduced motion: no scale animation, show the enlarged state at once, stars still.

## 10-fit
How the landing fills any portrait screen. `public/index.html` stays the drawing (280 x 380, the source of truth); `public/landing-fit.html` is the same drawing made to fit, and it is the reference for the builder. Open it in a window of any shape to see it.
- `01-fit-3x4-420x570.png`: 3:4 (0.737). Scale 1.5, extra E = 0: exactly the drawn design.
- `02-fit-9x16-360x640.png`: 9:16. Scale 1.286, E = +118, 5 journal entries.
- `03-fit-390x844.png`: 390 x 844 (iPhone class). Scale 1.393, E = +226, 8 entries.
- `04-fit-412x915.png`: 412 x 915 (Pixel class). Scale 1.471, E = +242, 9 entries.
- `05-fit-9x21-360x840.png`: 9:21, the tallest. Scale 1.286, E = +273, 9 entries (the page can show up to 12).
- **The rule** (from the design's own parts, not from a stretch): width fixes the scale, s = width / 280, so nothing is ever cropped or letterboxed at the sides; height gives H = height / s and the extra E = H - 380, never below 0. Ornaments are rigid and never stretch: the top cluster (title, topics, consolidate arrow, Lessons, I / TIME / AI) keeps its margin from the top (the title baseline stays at 28), the bottom cluster (decide arrow, Journey corner, Learning journal and its chevron) keeps its margin from the bottom (button baseline 30 above the edge). Only the seam gives: between y 212 and 262 it stretches by E on a smoothstep, so the cream line and its veins leave and join at their own angle. Lists grow, ornaments do not: one more journal entry per 40 units of E (entries = 3 + floor(E / 40), the pitch the list already has).
- **Edges:** wider than 3:4 the drawing stays as drawn (E = 0) and the page may run a few units past the screen; tablet and landscape art take over from there. At E = 0 the fit page matches `index.html` except for the anti-aliasing of the flattened seam (137 of 106400 pixels differ, none by more than 77 of 255).
- **Trade-off:** the orb sits at 46% of the screen at 3:4 and at about 27% at 9:21. The top cluster keeps its place on purpose (reading starts at the title) and the longer entry list carries the weight below.
  - **BUILD NOTE (not part of the design)**
    - **Target:** the seam between the orbs and the Journey corner, in `04-fit-412x915.png`.
    - **Compute** on load and on resize: s = innerWidth / 280; H = innerHeight / s; E = max(0, H - 380); SVG viewBox `0 0 280 H`, width 100%.
    - **Move:** the bottom cluster (decide arrow, Journey corner and its letters, Learning journal and its chevron) by translate(0, E). The top cluster and the orbs do not move.
    - **Seam:** the black field, the cream line and every vein map each point y to y + E * smoothstep((y - 212) / 50) between 212 and 262, y + E below, y above (smoothstep(t) = t*t*(3 - 2t)); subdivide segments in the zone to 0.5 unit first; the vein gradients map their y the same way.
    - **List:** entries = 3 + floor(E / 40), pitch 40, first at y 230, newest first. Entries 4 and on are placeholders.
    - **Never:** scale the SVG non-uniformly, crop it, or letterbox it at the sides. Generator: `veins-generator/fit.mjs`.

## Not designed yet
- Where search is reached from on the landing.
