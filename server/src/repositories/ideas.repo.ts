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
  const sets: string[] = [];
  const params: unknown[] = [];

  if (patch.title !== undefined) {
    sets.push("title = ?");
    params.push(patch.title);
  }
  if (patch.description !== undefined) {
    sets.push("description = ?");
    params.push(patch.description);
  }
  if (patch.category !== undefined) {
    sets.push("category = ?");
    params.push(patch.category);
  }
  if (patch.status !== undefined) {
    sets.push("status = ?");
    params.push(patch.status);
  }
  if (patch.notes !== undefined) {
    sets.push("notes = ?");
    params.push(patch.notes);
  }
  if (patch.hook !== undefined) {
    sets.push("hook = ?");
    params.push(patch.hook);
  }
  if (patch.links !== undefined) {
    sets.push("links = ?");
    params.push(JSON.stringify(patch.links));
  }
  if (patch.tags !== undefined) {
    sets.push("tags = ?");
    params.push(JSON.stringify(patch.tags));
  }
  if (patch.priority !== undefined) {
    sets.push("priority = ?");
    params.push(patch.priority);
  }
  if (patch.scheduledFor !== undefined) {
    sets.push("scheduled_for = ?");
    params.push(patch.scheduledFor);
  }

  if (sets.length === 0) return getIdea(id);

  sets.push("updated_at = ?");
  params.push(now(), id);

  const row = await db.get(`UPDATE ideas SET ${sets.join(", ")} WHERE id = ? RETURNING *`, params);
  return row ? toIdea(row) : null;
}

export async function deleteIdea(id: string): Promise<boolean> {
  // Execute delete + unlink inside a single transaction so drafts are never
  // left with dangling idea_id references if the second statement fails.
  const [deletedRows] = await db.transaction([
    { sql: "DELETE FROM ideas WHERE id = ? RETURNING id", params: [id] },
    { sql: "UPDATE drafts SET idea_id = NULL WHERE idea_id = ?", params: [id] },
  ]);
  return (deletedRows?.length ?? 0) > 0;
}

export async function countOpenIdeas(): Promise<number> {
  const row = await db.get("SELECT COUNT(*) as count FROM ideas WHERE status = 'idea'");
  return Number(row?.count ?? 0);
}
