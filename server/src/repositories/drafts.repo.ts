import { db, newId, now, type Row } from "../db.js";
import type { Draft } from "../types.js";

const str = (v: unknown) => (v == null ? null : String(v));

const toDraft = (r: Row): Draft => ({
  id: String(r.id),
  title: String(r.title),
  body: String(r.body),
  ideaId: str(r.idea_id),
  category: str(r.category),
  status: String(r.status) as Draft["status"],
  scheduledFor: str(r.scheduled_for),
  postedAt: str(r.posted_at),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

export async function listDrafts(): Promise<Draft[]> {
  return (await db.all("SELECT * FROM drafts ORDER BY updated_at DESC")).map(toDraft);
}

export async function getDraft(id: string): Promise<Draft | null> {
  const r = await db.get("SELECT * FROM drafts WHERE id = ?", [id]);
  return r ? toDraft(r) : null;
}

export async function insertDraft(input: {
  title: string;
  body: string;
  ideaId: string | null;
  category: string | null;
  status: Draft["status"];
  scheduledFor: string | null;
  postedAt: string | null;
}): Promise<Draft> {
  const id = newId();
  const t = now();
  await db.run(
    "INSERT INTO drafts (id, title, body, idea_id, category, status, scheduled_for, posted_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [id, input.title, input.body, input.ideaId, input.category, input.status, input.scheduledFor, input.postedAt, t, t],
  );
  return (await getDraft(id))!;
}

export async function updateDraft(id: string, patch: Partial<Draft>): Promise<Draft | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  if (patch.title !== undefined) {
    sets.push("title = ?");
    params.push(patch.title);
  }
  if (patch.body !== undefined) {
    sets.push("body = ?");
    params.push(patch.body);
  }
  if (patch.ideaId !== undefined) {
    sets.push("idea_id = ?");
    params.push(patch.ideaId);
  }
  if (patch.category !== undefined) {
    sets.push("category = ?");
    params.push(patch.category);
  }
  if (patch.status !== undefined) {
    sets.push("status = ?");
    params.push(patch.status);
  }
  if (patch.scheduledFor !== undefined) {
    sets.push("scheduled_for = ?");
    params.push(patch.scheduledFor);
  }
  if (patch.postedAt !== undefined) {
    sets.push("posted_at = ?");
    params.push(patch.postedAt);
  } else if (patch.status === "posted") {
    sets.push("posted_at = COALESCE(posted_at, ?)");
    params.push(now());
  }

  if (sets.length === 0) return getDraft(id);

  sets.push("updated_at = ?");
  params.push(now(), id);

  const row = await db.get(`UPDATE drafts SET ${sets.join(", ")} WHERE id = ? RETURNING *`, params);
  return row ? toDraft(row) : null;
}

export async function deleteDraft(id: string): Promise<boolean> {
  // RETURNING (supported by both the SQLite and Postgres drivers) makes
  // this atomic: a check-then-delete could report success for a row a
  // concurrent request already removed.
  const rows = await db.all("DELETE FROM drafts WHERE id = ? RETURNING id", [id]);
  return rows.length > 0;
}

export async function unlinkIdeaFromDrafts(ideaId: string): Promise<void> {
  await db.run("UPDATE drafts SET idea_id = NULL WHERE idea_id = ?", [ideaId]);
}

export async function countActiveDrafts(): Promise<number> {
  const row = await db.get("SELECT COUNT(*) as count FROM drafts WHERE status NOT IN ('posted', 'archived')");
  return Number(row?.count ?? 0);
}
