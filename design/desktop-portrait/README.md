# Desktop portrait: design reference

Each PNG is one screen at 720 x 1280 CSS px, exported at 2x (1440 x 2560 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders (the sheet is the canvas image at its working size).
These are the counterparts of `../mobile-portrait/` and `../mobile-landscape/`: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- 1280 x 720 is taken as the smallest desktop; portrait is that screen turned on its side (720 x 1280).
- Single pane like the tablet, tuned for a mouse: rows about 52px, a slim 56px bar, 56px margins, smaller icons.
- Reading text sits in a column with 72px side margins so lines stay a comfortable length.
- The whole entry fits in the window, so "Newer" and "Older" are visible without scrolling.
- Short lists leave empty space below them; that is intended.

## Rules inherited from the phone designs
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.
- Search is global across consolidations and the journal.

## 01-landing
- `01-landing.png`: the landing redrawn for 720 x 1280.
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). The mobile-portrait composition mapped to 720 x 1280; sizes scale with the divider (12 px). This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-entries.png`: after tapping a topic.
- `02-entry-reading.png`: an entry, with "Newer" and "Older" at its end.

## 03-search
- `01-search-empty.png`, `02-search-results.png`.

## 04-learning-journal
- `01-months.png`, `02-month-long-scrolled.png` (pinned month row with "all months"), `03-all-months.png`.

## 05-journal-entry
- `01-entry-reading.png`: a journal entry on the white field.

## Not designed here yet
- Hover and keyboard-focus states, keyboard shortcuts for search, long-title variants and the landing tap-target marking.
