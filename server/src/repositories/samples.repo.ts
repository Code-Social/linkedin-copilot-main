import { buildPatch, db, newId, now, type Row } from "../db.js";
import type { Feedback, Sample } from "../types.js";

const str = (v: unknown) => (v == null ? null : String(v));
const num = (v: unknown) => (v == null ? null : Number(v));

const toSample = (r: Row): Sample => ({
  id: String(r.id),
  text: String(r.text),
  postedOn: str(r.posted_on),
  topic: str(r.topic),
  reactions: num(r.reactions),
  comments: num(r.comments),
  reposts: num(r.reposts),
  feedback: (r.feedback as Feedback) ?? null,
  notes: str(r.notes),
  createdAt: String(r.created_at),
});

export async function listSamples(): Promise<Sample[]> {
  return (await db.all("SELECT * FROM samples ORDER BY COALESCE(posted_on, created_at) DESC")).map(toSample);
}

export async function getSample(id: string): Promise<Sample | null> {
  const r = await db.get("SELECT * FROM samples WHERE id = ?", [id]);
  return r ? toSample(r) : null;
}

export async function createSample(input: Partial<Sample> & { text: string }): Promise<Sample> {
  const id = newId();
  await db.run(
    "INSERT INTO samples (id, text, posted_on, topic, reactions, comments, reposts, feedback, notes, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [
      id,
      input.text.trim(),
      input.postedOn ?? null,
      input.topic ?? null,
      input.reactions ?? null,
      input.comments ?? null,
      input.reposts ?? null,
      input.feedback ?? null,
      input.notes ?? null,
      now(),
    ],
  );
  return (await getSample(id))!;
}

const SAMPLE_PATCH_COLUMNS = {
  text: "text",
  postedOn: "posted_on",
  topic: "topic",
  reactions: "reactions",
  comments: "comments",
  reposts: "reposts",
  feedback: "feedback",
  notes: "notes",
} as const;

export async function updateSample(id: string, patch: Partial<Sample>): Promise<Sample | null> {
  const { sets, values } = buildPatch(patch, SAMPLE_PATCH_COLUMNS);
  if (sets.length === 0) return getSample(id);
  values.push(id);
  const rows = await db.all(`UPDATE samples SET ${sets.join(", ")} WHERE id = ? RETURNING *`, values);
  return rows[0] ? toSample(rows[0]) : null;
}

export async function deleteSample(id: string): Promise<boolean> {
  // RETURNING (supported by both the SQLite and Postgres drivers) makes
  // this atomic: a check-then-delete could report success for a row a
  // concurrent request already removed.
  const rows = await db.all("DELETE FROM samples WHERE id = ? RETURNING id", [id]);
  return rows.length > 0;
}
