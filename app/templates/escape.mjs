const ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// Single pass, so "&" is escaped once and never re-escaped.
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}
