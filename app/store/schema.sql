-- Learning Journal schema (final). Idempotent: safe to run again.
-- ids are AUTOINCREMENT so they are never reused (a new category can never adopt old orphans).
-- posts.section_id has NO foreign key on purpose: deleting a section leaves its posts as orphans.
CREATE TABLE IF NOT EXISTS sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('category', 'page')),
  ord INTEGER NOT NULL,
  key TEXT UNIQUE
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  section_id INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'live')),
  body TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS posts_order ON posts (date DESC, id DESC);
INSERT OR IGNORE INTO sections (name, kind, ord, key) VALUES
  ('Learning journal', 'page', 1, 'journal'),
  ('Decisions', 'page', 2, 'decisions'),
  ('Lessons', 'page', 3, 'lessons'),
  ('Journey', 'page', 4, 'journey'),
  ('Time', 'page', 5, 'time'),
  ('I', 'page', 6, 'i'),
  ('AI', 'page', 7, 'ai');
