# Tablet landscape: design reference

Each PNG is one screen at 960 x 600 CSS px, exported at 2x (1920 x 1200 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders (the sheet is the canvas image at its working size).
These are the counterparts of `../mobile-portrait/` and `../mobile-landscape/`: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- The 600 x 960 tablet turned on its side. At 960 wide a list and its content fit side by side, so Consolidations and the Learning journal use a split view: list on the left (340px), content on the right.
- Tapping an entry fills the right pane; the selected row is highlighted. The journal entry's reading screen is that right pane, so there is no separate Journal entry folder.
- "Newer" and "Older" sit side by side at the end of an entry.
- Search is a centred column with wide margins.
- The landing is redrawn for the wide screen; "consolidate" (top right) and "decide" (bottom left) mirror each other.

## Rules inherited from the phone designs
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.
- Search is global across consolidations and the journal.

## 01-landing
- `01-landing.png`: the landscape landing.
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). The mobile-landscape composition mapped to 960 x 600; sizes scale with the divider (12 px). This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-and-entry.png`: the topic's entries on the left, the selected entry on the right.
- `02-entry-reading-end.png`: the end of the entry, "Newer" and "Older" side by side.

## 03-search
- `01-search-empty.png`, `02-search-results.png`: field and hint; results together.

## 04-learning-journal
- `01-months-and-entry.png`: months and entries on the left, the open journal entry on the right.
- `02-month-long-scrolled-and-entry.png`: a 25-entry month, scrolled; pinned month row with "all months".
- `03-all-months-latest-open.png`: all months listed; with nothing selected the right pane shows the latest entry.

## Not designed here yet
- Long-title variants and the landing tap-target marking.
