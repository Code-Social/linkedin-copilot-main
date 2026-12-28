import { db } from "../db.js";
import type { Idea } from "../types.js";
import * as draftsRepo from "../repositories/drafts.repo.js";
import * as ideasRepo from "../repositories/ideas.repo.js";

export async function listIdeas(): Promise<Idea[]> {
  return ideasRepo.listIdeas();
}

export async function createIdea(input: Partial<Idea> & { title: string }): Promise<Idea> {
  return ideasRepo.createIdea(input);
}

export async function updateIdea(id: string, patch: Partial<Idea>): Promise<Idea | null> {
  return ideasRepo.updateIdea(id, patch);
}

export async function deleteIdea(id: string): Promise<boolean> {
  return db.transaction(async () => {
    const deleted = await ideasRepo.deleteIdea(id);
    if (deleted) await draftsRepo.unlinkIdeaFromDrafts(id);
    return deleted;
  });
}
