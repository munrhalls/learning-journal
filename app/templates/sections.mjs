import { hasPanes, renderSectionPage } from "./section-page.mjs";

// Decisions, Lessons, Journey and Time: the list look from the mocks, the list mechanism of every page.
// Richer behaviour in the mocks (a lesson opening its source entry, decision reasons) is deferred.
// On single-column sizes a post opens as the reading screen that fits the field: white for decisions
// (like a journal entry), black for the others (like an entry); the multi-pane sizes keep the list beside it.
const KINDS = {
  decisions: { list: "decide", post: (size) => (hasPanes(size) ? "decide" : "journal-entry"), loremAs: "excerpt" },
  lessons: { list: "lessons", post: (size) => (hasPanes(size) ? "lessons" : "entry-end"), loremAs: "title" },
  journey: { list: "journey", post: (size) => (hasPanes(size) ? "journey" : "entry-end"), strip: true },
  time: { list: "time", post: (size) => (hasPanes(size) ? "time" : "entry-end"), strip: true },
};

export const SECTION_KEYS = Object.keys(KINDS);

// key: "decisions" | "lessons" | "journey" | "time"; input as in list.mjs
export function renderPageSection(key, input) {
  const kind = KINDS[key];
  if (!kind) throw new Error(`no list template for page section ${JSON.stringify(key)}`);
  return renderSectionPage(kind, input);
}
