import { db } from "../db.js";
import { parseBulkPosts } from "../parsers.js";
import type { Sample } from "../types.js";
import * as samplesRepo from "../repositories/samples.repo.js";

export async function listSamples(): Promise<Sample[]> {
  return samplesRepo.listSamples();
}

export async function createSample(input: Partial<Sample> & { text: string }): Promise<Sample> {
  return samplesRepo.createSample(input);
}

export async function createSamplesBulk(rawText: string): Promise<{ created: number }> {
  const posts = parseBulkPosts(rawText);
  if (posts.length === 0) return { created: 0 };
  await db.transaction(async () => {
    for (const text of posts) {
      await samplesRepo.createSample({ text });
    }
  });
  return { created: posts.length };
}

export async function updateSample(id: string, patch: Partial<Sample>): Promise<Sample | null> {
  return samplesRepo.updateSample(id, patch);
}

export async function deleteSample(id: string): Promise<boolean> {
  return samplesRepo.deleteSample(id);
}
