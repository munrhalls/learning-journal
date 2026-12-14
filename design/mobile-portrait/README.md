# Mobile portrait: design reference

Each PNG is one screen at 280 x 380 CSS px, exported at 2x (560 x 760 px). 280 x 380 is the smallest screen the site supports; larger sizes scale from it.
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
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
- `05-landing-arrows.png`: the approved landing with both arrows redrawn, and the default mobile design. Each arrow is a thick curved shaft (16.25 px, about 2.5x the cream divider) that passes under the divider and changes colour there: "consolidate" is black on the white side with a clean white head on the black side; "decide" is the mirror, white on the black side with a clean black head on the white side. The word sits inside the shaft, centred and following the curve, 8.2 px bold (white for consolidate, black for decide). The long tail dissolves into eight strips that fade at different lengths and is cut straight; the head is clean. The head is 2x the shaft wide on consolidate and 1.7x on decide (narrower to clear the Journey corner), and its tip is 0.66x its base width away from the base. The shaft overlaps the head so no seam line shows. The consolidate tail ends above the Lessons horn, and the decide arrow sits about 16 px up and right along the divider so its head clears the Journey corner. This replaces `04-landing-lessons.png` as the landing to build. Other device sizes wait until the owner says the refinements are done.
- `06-landing-arrows-rounded.png`: the approved landing with rounded arrowheads, and the default mobile design. Same arrows as `05-landing-arrows.png`, but each head has soft corners so it echoes the slightly hand-flowed cream divider while the arrow itself stays clean. The two barb corners are rounded with radius 3.25 (the divider's end radius); the tip is rounded 25% less (radius 2.44) so it stays pointed. The head is shortened by about 0.6 px to keep its length. This replaces `05-landing-arrows.png` as the landing to build, and the other device sizes follow it.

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

## Not designed yet
- Where search is reached from on the landing.
