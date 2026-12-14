# Large desktop: design reference

Each PNG is one screen at 1920 x 1080 CSS px (landscape), exported at 2x (3840 x 2160 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders. The sheet is the canvas image: frames on it are drawn at 50% of real size.
Counterpart of `../desktop-landscape/` for a larger screen: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- 1920 x 1080 is taken as the large desktop.
- Three panes: a left rail with the parent level (topics, or months), then the entries of the selected topic or month, then the open entry. A topic or month can be switched without going back to the landing.
- The open entry sits in a centred column about 760px wide, so lines stay a comfortable length.
- The rail replaces the "all months" row of the smaller targets: the months are always visible. The pinned header of a long month is the entries pane's own heading, which stays in place while the list scrolls.
- When no entry is selected, the right pane shows the latest entry of the selected month (or topic).
- Search is a centred column. "Newer" and "Older" sit side by side at the end of an entry.
- The landing is redrawn for 1920 x 1080 with mirrored consolidate / decide arrows and scaled type.

## Rules inherited from the smaller designs
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place"; a forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.
- Search is global across consolidations and the journal.

## 01-landing
- `01-landing.png`: the large desktop landing.
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). The mobile-landscape composition mapped to 1920 x 1080; sizes scale with the divider (20 px). This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-and-entry.png`: topics rail, the topic's entries, and the open entry.
- `02-entry-reading-end.png`: the end of the entry, "Newer" and "Older" side by side.

## 03-search
- `01-search-empty.png`, `02-search-results.png`.

## 04-learning-journal
- `01-months-and-entry.png`: months rail, the month's entries, the open journal entry.
- `02-month-long-scrolled-and-entry.png`: a 25-entry month, scrolled; the month heading stays pinned.
- `03-all-months-latest-open.png`: another month (November) selected; its latest entry opens on its own.

## Not designed here yet
- Hover and keyboard-focus states, keyboard shortcuts for search, long-title variants and the landing tap-target marking.
