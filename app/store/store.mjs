import { lit } from "./sql.mjs";
import { uniqueSlug } from "./slug.mjs";

export const MAX_BODY_BYTES = 40000;

const TITLE_MAX = 200;
const SECTION_NAME_MAX = 40;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = new Set(["draft", "live"]);
const SECTION_COLS = "id, name, kind, ord, key";
const POST_COLS = "id, slug, title, date, section_id, status, body";
const JOURNAL_SECTION = "(SELECT id FROM sections WHERE key = 'journal')";

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function assertId(id) {
  if (!Number.isSafeInteger(id)) throw new ValidationError("id must be an integer");
}

function mapSection(row) {
  return { id: row.id, name: row.name, kind: row.kind, ord: row.ord, key: row.key };
}

function mapPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    date: row.date,
    sectionId: row.section_id,
    status: row.status,
    body: row.body,
  };
}

function validate(input) {
  const { id, title, date, status, sectionId } = input;
  const body = input.body ?? "";

  if (id != null && !Number.isSafeInteger(id)) throw new ValidationError("id must be an integer");
  if (sectionId != null && !Number.isSafeInteger(sectionId)) {
    throw new ValidationError("sectionId must be an integer");
  }
  if (typeof title !== "string" || title.trim().length < 1 || title.trim().length > TITLE_MAX) {
    throw new ValidationError(`title must be 1..${TITLE_MAX} characters`);
  }
  if (typeof date !== "string" || !DATE_RE.test(date)) {
    throw new ValidationError("date must be YYYY-MM-DD");
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new ValidationError("date is not a real calendar date");
  }
  if (!STATUSES.has(status)) throw new ValidationError('status must be "draft" or "live"');
  if (typeof body !== "string") throw new ValidationError("body must be a string");
  if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
    throw new ValidationError(`body exceeds ${MAX_BODY_BYTES} bytes`);
  }

  return {
    id: id ?? undefined,
    title: title.trim(),
    date,
    status,
    body,
    sectionId: sectionId ?? undefined,
  };
}

export function createStore(run, uploadImage) {
  async function createPost(v) {
    const [taken] = await run("SELECT slug FROM posts");
    const slug = uniqueSlug(v.title, taken.results.map((r) => r.slug));
    const section = v.sectionId === undefined ? JOURNAL_SECTION : lit(v.sectionId);
    const [entry] = await run(
      `INSERT INTO posts (slug, title, date, section_id, status, body) ` +
        `VALUES (${lit(slug)}, ${lit(v.title)}, ${lit(v.date)}, ${section}, ${lit(v.status)}, ${lit(v.body)}) ` +
        `RETURNING ${POST_COLS}`,
    );
    return mapPost(entry.results[0]);
  }

  async function updatePost(v) {
    const sets = [
      `title = ${lit(v.title)}`,
      `date = ${lit(v.date)}`,
      `status = ${lit(v.status)}`,
      `body = ${lit(v.body)}`,
    ];
    if (v.sectionId !== undefined) sets.push(`section_id = ${lit(v.sectionId)}`);
    const [entry] = await run(
      `UPDATE posts SET ${sets.join(", ")} WHERE id = ${lit(v.id)} RETURNING ${POST_COLS}`,
    );
    const row = entry.results[0];
    if (!row) throw new ValidationError("post not found");
    return mapPost(row);
  }

  return {
    uploadImage,

    async listSections() {
      const [entry] = await run(`SELECT ${SECTION_COLS} FROM sections ORDER BY ord, id`);
      return entry.results.map(mapSection);
    },

    async listPosts() {
      const [entry] = await run(`SELECT ${POST_COLS} FROM posts ORDER BY date DESC, id DESC`);
      return entry.results.map(mapPost);
    },

    async getPost(id) {
      if (!Number.isSafeInteger(id)) throw new ValidationError("id must be an integer");
      const [entry] = await run(`SELECT ${POST_COLS} FROM posts WHERE id = ${lit(id)}`);
      const row = entry.results[0];
      return row ? mapPost(row) : null;
    },

    async snapshot() {
      const [sections, posts] = await run(
        `SELECT ${SECTION_COLS} FROM sections ORDER BY ord, id; ` +
          `SELECT ${POST_COLS} FROM posts ORDER BY date DESC, id DESC`,
      );
      return {
        sections: sections.results.map(mapSection),
        posts: posts.results.map(mapPost),
      };
    },

    async savePost(input) {
      const v = validate(input);
      return v.id === undefined ? createPost(v) : updatePost(v);
    },

    async saveSection(input) {
      if (typeof input !== "object" || input === null) {
        throw new ValidationError("input must be an object");
      }
      const { id } = input;
      if (id != null) assertId(id);
      const name = typeof input.name === "string" ? input.name.trim() : "";
      if (name.length < 1 || name.length > SECTION_NAME_MAX) {
        throw new ValidationError(`name must be 1..${SECTION_NAME_MAX} characters`);
      }

      if (id == null) {
        const [entry] = await run(
          `INSERT INTO sections (name, kind, ord) VALUES (${lit(name)}, 'category', ` +
            `COALESCE((SELECT MAX(ord) FROM sections WHERE kind = 'category'), 0) + 1) ` +
            `RETURNING ${SECTION_COLS}`,
        );
        return mapSection(entry.results[0]);
      }

      const [entry] = await run(
        `UPDATE sections SET name = ${lit(name)} WHERE id = ${lit(id)} AND kind = 'category' ` +
          `RETURNING ${SECTION_COLS}`,
      );
      const row = entry.results[0];
      if (!row) throw new ValidationError("category not found");
      return mapSection(row);
    },

    async deleteSection(id) {
      assertId(id);
      const [entry] = await run(
        `DELETE FROM sections WHERE id = ${lit(id)} AND kind = 'category' RETURNING id`,
      );
      if (!entry.results[0]) throw new ValidationError("category not found");
      return { id };
    },

    async setCategoryOrder(ids) {
      if (
        !Array.isArray(ids) ||
        ids.length === 0 ||
        !ids.every((id) => Number.isSafeInteger(id)) ||
        new Set(ids).size !== ids.length
      ) {
        throw new ValidationError("ids must be a non-empty list of distinct integers");
      }
      const updates = ids.map(
        (id, i) =>
          `UPDATE sections SET ord = ${i + 1} WHERE id = ${lit(id)} AND kind = 'category'`,
      );
      const entries = await run(
        [...updates, `SELECT ${SECTION_COLS} FROM sections ORDER BY ord, id`].join("; "),
      );
      return entries.at(-1).results.map(mapSection);
    },

    async deletePost(id) {
      assertId(id);
      const [entry] = await run(`DELETE FROM posts WHERE id = ${lit(id)} RETURNING id`);
      if (!entry.results[0]) throw new ValidationError("post not found");
      return { id };
    },
  };
}
