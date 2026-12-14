# Desktop landscape: design reference

Each PNG is one screen at 1280 x 720 CSS px, exported at 2x (2560 x 1440 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders (the sheet is the canvas image at its working size).
These are the counterparts of `../mobile-portrait/` and `../mobile-landscape/`: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- 1280 x 720 is taken as the smallest desktop.
- Split view like the tablet landscape: list pane on the left (400px), content on the right. The content column keeps lines about 640px wide even though the pane is wider.
- The journal entry's reading screen is the right pane, so there is no separate Journal entry folder.
- Search is a centred column; "Newer" and "Older" sit side by side.
- The landing is redrawn for 1280 x 720 with mirrored arrows and the journal block centred in the white area.

## Rules inherited from the phone designs
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.
- Search is global across consolidations and the journal.

## 01-landing
- `01-landing.png`: the desktop landing.
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). The mobile-landscape composition mapped to 1280 x 720; sizes scale with the divider (14 px). This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-and-entry.png`: entries on the left, the selected entry on the right.
- `02-entry-reading-end.png`: the end of the entry, "Newer" and "Older" side by side.

## 03-search
- `01-search-empty.png`, `02-search-results.png`.

## 04-learning-journal
- `01-months-and-entry.png`, `02-month-long-scrolled-and-entry.png` (pinned month row with "all months"), `03-all-months-latest-open.png`.

## Not designed here yet
- Hover and keyboard-focus states, keyboard shortcuts for search, long-title variants and the landing tap-target marking.
