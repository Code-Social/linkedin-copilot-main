import { db, newId, now, parseJson, type Row } from "../db.js";
import type { Idea } from "../types.js";

const str = (v: unknown) => (v == null ? null : String(v));

const toIdea = (r: Row): Idea => ({
  id: String(r.id),
  title: String(r.title),
  description: str(r.description),
  category: str(r.category),
  status: String(r.status) as Idea["status"],
  notes: str(r.notes),
  hook: str(r.hook),
  links: parseJson<string[]>(r.links, []),
  tags: parseJson<string[]>(r.tags, []),
  priority: (String(r.priority) as Idea["priority"]) || "medium",
  scheduledFor: str(r.scheduled_for),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

export async function listIdeas(): Promise<Idea[]> {
  return (await db.all("SELECT * FROM ideas ORDER BY updated_at DESC")).map(toIdea);
}

export async function getIdea(id: string): Promise<Idea | null> {
  const r = await db.get("SELECT * FROM ideas WHERE id = ?", [id]);
  return r ? toIdea(r) : null;
}

export async function createIdea(input: Partial<Idea> & { title: string }): Promise<Idea> {
  const id = newId();
  const t = now();
  await db.run(
    "INSERT INTO ideas (id, title, description, category, status, notes, hook, links, tags, priority, scheduled_for, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
    [
      id,
      input.title.trim(),
      input.description ?? null,
      input.category ?? null,
      input.status ?? "idea",
      input.notes ?? null,
      input.hook ?? null,
      JSON.stringify(input.links ?? []),
      JSON.stringify(input.tags ?? []),
      input.priority ?? "medium",
      input.scheduledFor ?? null,
      t,
      t,
    ],
  );
  return (await getIdea(id))!;
}

export async function updateIdea(id: string, patch: Partial<Idea>): Promise<Idea | null> {
  const cur = await getIdea(id);
  if (!cur) return null;
  const n = { ...cur, ...patch };
  await db.run(
    "UPDATE ideas SET title=?, description=?, category=?, status=?, notes=?, hook=?, links=?, tags=?, priority=?, scheduled_for=?, updated_at=? WHERE id=?",
    [
      n.title,
      n.description,
      n.category,
      n.status,
      n.notes,
      n.hook,
      JSON.stringify(n.links),
      JSON.stringify(n.tags),
      n.priority,
      n.scheduledFor,
      now(),
      id,
    ],
  );
  return getIdea(id);
}

export async function deleteIdea(id: string): Promise<boolean> {
  // RETURNING (supported by both the SQLite and Postgres drivers) makes
  // this atomic: a check-then-delete could report success for a row a
  // concurrent request already removed.
  const rows = await db.all("DELETE FROM ideas WHERE id = ? RETURNING id", [id]);
  return rows.length > 0;
}

export async function countOpenIdeas(): Promise<number> {
  const row = await db.get("SELECT COUNT(*) as count FROM ideas WHERE status = 'idea'");
  return Number(row?.count ?? 0);
}
