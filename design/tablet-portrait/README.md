# Tablet portrait: design reference

Each PNG is one screen at 600 x 960 CSS px, exported at 2x (1200 x 1920 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders (the sheet is the canvas image at its working size).
These are the counterparts of `../mobile-portrait/` and `../mobile-landscape/`: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- 600 x 960 is taken as the smallest tablet (the 7-inch class, where tablet layouts start).
- Same single-pane structure as the phone, with larger type (body 18px / 29px line), 40px page margins and 56-64px rows.
- Reading text keeps about 55 characters per line.
- The reading screens use a slim 56px bar; the large title scrolls with the text.
- Short lists leave empty space below them; that is intended, not a gap to fill.

## Rules inherited from the phone designs
- Back is one level up. Home returns to the landing from any depth.
- A chevron means "expand in place" (down = collapsed, up = open). A forward arrow means "opens a screen".
- Entries are numbered and never revised, so there is no "updated" date. Journal entries show only their date.
- Search is global across consolidations and the journal.

## 01-landing
- `01-landing.png`: the landing redrawn for 600 x 960, with the consolidate / decide arrows and the I / AI circles.
- `02-landing-journey-lessons-arrows.png`: the landing with the approved mobile-portrait design carried over: the Journey corner (cosmos wedge with the word) at the seam's bottom end, the Lessons horn branching from the seam on the white side, and the two redrawn arrows (thick curved shaft, rounded head, word inside, faded tail, colour change under the divider). The mobile-portrait composition mapped to 600 x 960; sizes scale with the divider (12 px). The decide tail is trimmed 14 px so it clears the AI row. This replaces `01-landing.png` as the landing to build. A first pass at this size: review it on the canvas.

## 02-consolidations
- `01-topic-entries.png`: after tapping a topic. Numbered entries, newest first.
- `02-entry-reading.png`: an entry. Number and title, published date, cream body text, white subheads.
- `03-entry-reading-end.png`: the end of an entry, "Newer" and "Older" rows.
- `04-topic-entries-long-titles.png`: long titles wrap to 2 lines, then "..."; the number stays on the top line of its row.
- `05-entry-reading-long-title.png`: a long title wraps in full and pushes the rest down.

## 03-search
- `01-search-empty.png`: search field and a one-line hint.
- `02-search-results.png`: consolidations and journal entries in one list.
- `03-search-results-long-titles.png`: titles wrap to 2 lines, then "..."; the snippet stays on one line.

## 04-learning-journal
- `01-months.png`: newest month open, older months collapsed with counts.
- `02-month-long-scrolled.png`: a month with 25 entries, scrolled; the month row stays pinned and carries "all months".
- `03-all-months.png`: after tapping "all months".

## 05-journal-entry
- `01-entry-reading.png`: a journal entry on the white field: title, date, body, subheads.

## 07-arrows
The click-through screens carried from `../mobile-portrait/07-arrows`. Same rules as mobile (field follows the arrow head, amber tappable on black, bold black on white, Back returns to the landing); sizes come from this size's own list screens: 34 title, 22 row title, 14 meta, 17 reason, 16 row padding. Text is placeholder.
- `01-consolidations.png`: after tapping the consolidate arrow. Black. Every consolidation, newest first: muted topic and date, amber number and title.
- `02-decisions.png`: after tapping the decide arrow. White. Decisions, newest first: muted date, bold black title, one-line grey reason cut with "...".

## 08-corners
- `01-lessons.png`: after tapping the Lessons horn. Black. Short amber sentences (up to 2 lines) with a muted "from topic, number" line; each opens its source entry.
- `02-journey.png`: after tapping the Journey corner. Black. A white hand-flowed strip with amber dots; a muted date and amber title beside each dot. Strip, dots and ring are the mobile ones scaled by the title ratio 22 / 14.

## 09-orbs
- `01-about-me.png`: after tapping the I orb. Black. A 72 px amber orb with the I beside "About me", a cream hairline, cream body text, white bold subheads.
- `02-about-ai.png`: after tapping the AI orb. White. A cream orb with "AI" beside "About AI", black text and subheads.

The theme numbers match the mobile-portrait folders; there is no `06` here because the tap map is a mobile-portrait reference only.

## Not designed here yet
- The landing tap-target marking and the scrolled-to-end view of the month list. They follow the phone rules.
