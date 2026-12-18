# Tablet landscape: design reference

Each PNG is one screen at 960 x 600 CSS px, exported at 2x (1920 x 1200 px).
`index.png` shows every screen on one sheet, one column per theme, in the same order as the folders (the sheet is the canvas image at its working size).
These are the counterparts of `../mobile-portrait/` and `../mobile-landscape/`: same screens, same look, same rules. Only what the size changes is listed here.

Look: black field, white field, cream seam `#f5e6c8`, amber `#ffb000`. No other palette.
Titles are placeholders; text in the reading screens is lorem ipsum.

## What changes at this size
- The 600 x 960 tablet turned on its side. At 960 wide a list and its content fit side by side, so Consolidations and the Learning journal use a split view: list on the left (340px), content on the right.
- Tapping an entry fills the right pane; the selected row is highlighted. The journal entry's reading screen is that right pane, so `05-journal-entry` only shows a different entry open in it.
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
- `03-topic-and-entry-long-titles.png`: long titles in the list wrap to 2 lines, then "..."; the number stays on the top line of its row. The selected entry's title in the right pane wraps in full.

## 03-search
- `01-search-empty.png`, `02-search-results.png`: field and hint; results together.
- `03-search-results-long-titles.png`: titles wrap to 2 lines, then "..."; the snippet stays on one line.

## 04-learning-journal
- `01-months-and-entry.png`: months and entries on the left, the open journal entry on the right.
- `02-month-long-scrolled-and-entry.png`: a 25-entry month, scrolled; pinned month row with "all months".
- `03-all-months-latest-open.png`: all months listed; with nothing selected the right pane shows the latest entry.

## 05-journal-entry
- `01-entry-reading.png`: the journal split view with the second journal entry open in the right pane (dated, no number). The right pane is the entry's reading screen, as on the phone, so this adds only a different selected entry to `04-learning-journal/01-months-and-entry.png`.

## 07-arrows
The click-through screens carried from `../mobile-portrait/07-arrows`. Same rules (field follows the arrow head, amber tappable on black, bold black on white, Back returns to the landing). Two panes like this size's own topic and journal screens: the list on the left (340 px, with the title and a 2 px cream hairline), the selected item's reading on the right, the first row selected (tinted, with a 4 px left edge: amber on black, black on white). About screens are one centred column like this size's search screens. Text is placeholder.
- `01-consolidations.png`: after tapping the consolidate arrow. Black. Every consolidation, newest first: muted topic and date, amber number and title.
- `02-decisions.png`: after tapping the decide arrow. White. Decisions, newest first: muted date and bold black title; the reason is in the reading.

## 08-corners
- `01-lessons.png`: after tapping the Lessons horn. Black. Short amber sentences (up to 2 lines) with a muted "from topic, number" line; each opens its source entry.
- `02-journey.png`: after tapping the Journey corner. Black. A white hand-flowed strip with amber dots; a muted date and amber title beside each dot.

## 09-orbs
- `01-about-me.png`: after tapping the I orb. Black. A 64 px amber orb with the I beside "About me", a cream hairline, cream body text, white bold subheads.
- `02-about-ai.png`: after tapping the AI orb. White. A cream orb with "AI" beside "About AI", black text and subheads.

The theme numbers match the mobile-portrait folders; there is no `06` here because the tap map is a mobile-portrait reference only.

## Not designed here yet
- The landing tap-target marking.
