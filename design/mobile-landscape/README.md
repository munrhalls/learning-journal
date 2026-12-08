# Mobile landscape: design reference

Each PNG is one screen at 380 x 280 CSS px (the 280 x 380 portrait floor turned on its side), exported at 2x (760 x 560 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders.
These are the landscape counterparts of `../mobile-portrait/`: same screens, same look, same rules. Only what the wide, short screen changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes in landscape
- Height is scarce (280px), width is plentiful. The bar and the large title share one row: small muted back link on the left, large title next to it, magnifier on the far right. Reading screens keep a slim 32px bar, and the title scrolls away with the text.
- Side margins are 28px so content clears a notch or rounded corners.
- Lists fit more per screen: all 7 consolidation entries are visible at once.
- "Newer" and "Older" sit side by side at the end of an entry instead of stacked.
- Search puts the back link and the search field on one row.
- The landing is redrawn: topics on the left (black), dated journal entries on the right (white), a near-vertical cream seam with the I / AI circles in the middle. "consolidate" (top right) and "decide" (bottom left) mirror each other, each about 34px from its edge.

## Rules inherited from portrait
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.

## 01-landing
- `01-landing.png`: the landscape landing.

## 02-consolidations
- `01-topic-entries.png`: after tapping a topic. Numbered entries, newest first; all 7 fit.
- `02-entry-reading.png`: an entry. Number and title, published date, cream body text, white subheads.
- `03-entry-reading-end.png`: the end of an entry, with "Newer" and "Older" side by side.

## 03-search
- `01-search-empty.png`: back link, search field, one-line hint.
- `02-search-results.png`: consolidations and journal entries in one list; label, amber title, snippet with the match in bold white.

## 04-learning-journal
- `01-months.png`: after tapping Learning journal. Newest month open, older months collapsed with their counts.
- `02-month-long-scrolled.png`: a month with 25 entries, scrolled. The month row stays pinned and carries "all months".
- `03-all-months.png`: after tapping "all months". Every month is a row.

## 05-journal-entry
- `01-entry-reading.png`: a journal entry on the white field: title, date, body, subheads.

## Not designed in landscape yet
- Long-title variants (lists, results, entry), the landing tap-target marking, and the scrolled-to-end view of the month list. They follow the portrait rules.
