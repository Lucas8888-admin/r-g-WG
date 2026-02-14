export type PostRecord = {
  id: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  date: string;
};

type RuntimeLocals = {
  runtime?: {
    env?: Record<string, any>;
  };
};

type RawRow = {
  id: string;
  title: string;
  summary: string;
  content: string;
  tags: string | null;
  date: string | null;
};

const normalizeTags = (value: string | null) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const mapRow = (row: RawRow): PostRecord => ({
  id: row.id,
  title: row.title,
  summary: row.summary,
  content: row.content,
  tags: normalizeTags(row.tags),
  date: row.date ?? "",
});

export const getDb = (locals: RuntimeLocals) => locals.runtime?.env?.DB;

export const ensureSchema = async (db: any) => {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      tags TEXT,
      date TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

export const seedIfEmpty = async (db: any, defaults: PostRecord[]) => {
  await ensureSchema(db);
  const countRow = await db
    .prepare("SELECT COUNT(*) as count FROM posts")
    .first();
  const count = Number(countRow?.count ?? 0);
  if (count > 0) return;

  for (const post of defaults) {
    await db
      .prepare(
        `
        INSERT INTO posts (id, title, summary, content, tags, date)
        VALUES (?, ?, ?, ?, ?, ?)
      `
      )
      .bind(
        post.id,
        post.title,
        post.summary,
        post.content,
        JSON.stringify(post.tags ?? []),
        post.date
      )
      .run();
  }
};

export const listPosts = async (db: any) => {
  await ensureSchema(db);
  const result = await db
    .prepare(
      "SELECT id, title, summary, content, tags, date FROM posts ORDER BY updated_at DESC"
    )
    .all();
  return (result.results ?? []).map(mapRow);
};

export const getPostById = async (db: any, id: string) => {
  await ensureSchema(db);
  const row = await db
    .prepare(
      "SELECT id, title, summary, content, tags, date FROM posts WHERE id = ? LIMIT 1"
    )
    .bind(id)
    .first();
  if (!row) return null;
  return mapRow(row as RawRow);
};

export const upsertPost = async (db: any, post: PostRecord) => {
  await ensureSchema(db);
  const payload = {
    ...post,
    date: post.date || new Date().toISOString().slice(0, 10),
  };

  await db
    .prepare(
      `
      INSERT INTO posts (id, title, summary, content, tags, date)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        summary = excluded.summary,
        content = excluded.content,
        tags = excluded.tags,
        date = excluded.date,
        updated_at = CURRENT_TIMESTAMP
    `
    )
    .bind(
      payload.id,
      payload.title,
      payload.summary,
      payload.content,
      JSON.stringify(payload.tags ?? []),
      payload.date
    )
    .run();

  return payload;
};

export const deletePostById = async (db: any, id: string) => {
  await ensureSchema(db);
  await db.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
};
