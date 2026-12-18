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
- `03-topic-and-entry-long-titles.png`: long titles in the list wrap to 2 lines, then "..."; the number stays on the top line of its row. The selected entry's title in the right pane wraps in full.

## 03-search
- `01-search-empty.png`, `02-search-results.png`.
- `03-search-results-long-titles.png`: titles wrap to 2 lines, then "..."; the snippet stays on one line.

## 04-learning-journal
- `01-months-and-entry.png`: months rail, the month's entries, the open journal entry.
- `02-month-long-scrolled-and-entry.png`: a 25-entry month, scrolled; the month heading stays pinned.
- `03-all-months-latest-open.png`: another month (November) selected; its latest entry opens on its own.

## 05-journal-entry
- `01-entry-reading.png`: the journal split view with the second journal entry open in the right pane (dated, no number). The right pane is the entry's reading screen, as on the phone, so this adds only a different selected entry to `04-learning-journal/01-months-and-entry.png`.

## 07-arrows
The click-through screens carried from `../mobile-portrait/07-arrows`. Same rules (field follows the arrow head, amber tappable on black, bold black on white, Back returns to the landing). They use this size's three panes: a 300 px rail with the group name and the selected item tinted (4 px left edge: amber on black, black on white), a 460 px list with a 36 px title and a 2 px cream hairline, and the reading on the right in a centred 760 px column. The rail groups are placeholders (all items, then topics or months); the owner can change them. About screens are one centred 760 px column under the top bar. Text is placeholder.
- `01-consolidations.png`: after tapping the consolidate arrow. Black. Rail: all consolidations, then the topics. List: every consolidation, newest first (muted topic and date, amber number and title). Reading: the selected entry.
- `02-decisions.png`: after tapping the decide arrow. White. Rail: all decisions, then months with counts. List: decisions, newest first (muted date, bold black title). Reading: the selected decision.

## 08-corners
- `01-lessons.png`: after tapping the Lessons horn. Black. Rail: all lessons, then the topics. List: short amber sentences (up to 2 lines) with a muted "from topic, number" line. Reading: the source entry of the selected lesson.
- `02-journey.png`: after tapping the Journey corner. Black. Rail: all milestones, then years. List: a white hand-flowed strip with amber dots, a muted date and an amber title beside each dot. Reading: the entry of the selected milestone.

## 09-orbs
- `01-about-me.png`: after tapping the I orb. Black. An 88 px amber orb with the I beside "About me", a cream hairline, cream body text, white bold subheads.
- `02-about-ai.png`: after tapping the AI orb. White. A cream orb with "AI" beside "About AI", black text and subheads.

The theme numbers match the mobile-portrait folders; there is no `06` here because the tap map is a mobile-portrait reference only.

## Not designed here yet
- Hover and keyboard-focus states, keyboard shortcuts for search and the landing tap-target marking.
