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
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). Drawn by hand for this frame: the Journey wedge sits at the seam's bottom end (smaller than on the phone portrait), the Lessons horn branches from the seam on the white side and runs off the right edge, the consolidate arrow runs left along the top, and the decide arrow rises above the Journey wedge so its head clears it. The dated list moved 10 px right to leave room. This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-entries.png`: after tapping a topic. Numbered entries, newest first; all 7 fit.
- `02-entry-reading.png`: an entry. Number and title, published date, cream body text, white subheads.
- `03-entry-reading-end.png`: the end of an entry, with "Newer" and "Older" side by side.
- `04-topic-entries-long-titles.png`: long titles wrap to 2 lines, then "..."; the number stays on the top line of its row.
- `05-entry-reading-long-title.png`: a long title wraps in full and pushes the rest down.

## 03-search
- `01-search-empty.png`: back link, search field, one-line hint.
- `02-search-results.png`: consolidations and journal entries in one list; label, amber title, snippet with the match in bold white.
- `03-search-results-long-titles.png`: titles wrap to 2 lines, then "..."; the snippet stays on one line.

## 04-learning-journal
- `01-months.png`: after tapping Learning journal. Newest month open, older months collapsed with their counts.
- `02-month-long-scrolled.png`: a month with 25 entries, scrolled. The month row stays pinned and carries "all months".
- `03-all-months.png`: after tapping "all months". Every month is a row.

## 05-journal-entry
- `01-entry-reading.png`: a journal entry on the white field: title, date, body, subheads.

## 07-arrows
The click-through screens carried from `../mobile-portrait/07-arrows`, turned on their side. Same rules (field follows the arrow head, amber tappable on black, bold black on white, Back returns to the landing). List screens follow this size's own list pattern: the title sits in the 43 px bar beside "Home" and the magnifier, and the bar's 1.5 px cream bottom border is the hairline; rows use 7 px padding, a 10 px meta line, 14 px titles and 12 px reasons, with 28 px side margins. Text is placeholder.
- `01-consolidations.png`: after tapping the consolidate arrow. Black. Every consolidation, newest first: muted topic and date, amber number and title.
- `02-decisions.png`: after tapping the decide arrow. White. Decisions, newest first: muted date, bold black title, one-line grey reason cut with "...".

## 08-corners
- `01-lessons.png`: after tapping the Lessons horn. Black. Short amber sentences (up to 2 lines) with a muted "from topic, number" line; each opens its source entry.
- `02-journey.png`: after tapping the Journey corner. Black. A white hand-flowed strip with amber dots; a muted date and amber title beside each dot, same size as on the phone in portrait.

## 09-orbs
Reading screens: the short 32 px bar, then the orb header, then the body, which runs off the bottom like the other reading screens.
- `01-about-me.png`: after tapping the I orb. Black. A 36 px amber orb with the I beside "About me", a cream hairline, cream body text, white bold subheads.
- `02-about-ai.png`: after tapping the AI orb. White. A cream orb with "AI" beside "About AI", black text and subheads.

The theme numbers match the mobile-portrait folders; there is no `06` here because the tap map is a mobile-portrait reference only.

## Not designed in landscape yet
- The landing tap-target marking, and the scrolled-to-end view of the month list. They follow the portrait rules.
