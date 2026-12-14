import type { DashboardSummary, VoiceReport, WorkspaceCounts } from "../types.js";
import { computeStats } from "../voice.js";
import * as draftsRepo from "../repositories/drafts.repo.js";
import * as ideasRepo from "../repositories/ideas.repo.js";
import * as samplesRepo from "../repositories/samples.repo.js";

export async function getWorkspaceCounts(): Promise<WorkspaceCounts> {
  const [ideas, drafts] = await Promise.all([ideasRepo.countOpenIdeas(), draftsRepo.countActiveDrafts()]);
  return { ideas, drafts };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [ideas, drafts, samples] = await Promise.all([
    ideasRepo.listIdeas(),
    draftsRepo.listDrafts(),
    samplesRepo.listSamples(),
  ]);

  const stats = computeStats(samples.filter((s) => s.feedback !== "not").map((s) => s.text));
  const today = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);

  const upcoming = [
    ...drafts
      .filter((d) => d.scheduledFor && d.scheduledFor >= today && d.status !== "posted")
      .map((d) => ({ id: d.id, title: d.title, date: d.scheduledFor!, href: `/drafts/${d.id}`, status: d.status })),
    ...ideas
      .filter((i) => i.scheduledFor && i.scheduledFor >= today && i.status !== "posted")
      .map((i) => ({ id: i.id, title: i.title, date: i.scheduledFor!, href: `/ideas?open=${i.id}`, status: i.status })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const ready = drafts.filter((d) => d.status === "ready");
  const scheduledAndReady = [
    ...ready
      .filter((r) => !upcoming.some((u) => u.id === r.id))
      .map((d) => ({ id: d.id, title: d.title, date: "", href: `/drafts/${d.id}`, status: d.status })),
    ...upcoming,
  ].slice(0, 5);

  const openIdeasAll = ideas.filter((i) => i.status === "idea");
  const openIdeas = [...openIdeasAll]
    .sort((a, b) => ["high", "medium", "low"].indexOf(a.priority) - ["high", "medium", "low"].indexOf(b.priority))
    .slice(0, 6);

  return {
    readyCount: ready.length,
    openCount: openIdeasAll.length,
    scheduledAndReady,
    working: drafts.filter((d) => d.status === "drafting" || d.status === "needs_work").slice(0, 5),
    openIdeas,
    stats,
  };
}

export async function getVoiceReport(): Promise<VoiceReport> {
  const samples = await samplesRepo.listSamples();
  const usable = samples.filter((s) => s.feedback !== "not");
  const favorites = samples.filter((s) => s.feedback === "exact");

  return {
    stats: computeStats(usable.map((s) => s.text)),
    favStats: favorites.length >= 2 ? computeStats(favorites.map((s) => s.text)) : null,
    favoriteCount: favorites.length,
  };
}

export async function getCalendarData() {
  const [ideas, drafts, samples] = await Promise.all([
    ideasRepo.listIdeas(),
    draftsRepo.listDrafts(),
    samplesRepo.listSamples(),
  ]);

  return {
    ideas,
    drafts,
    sampleTopics: samples.map((s) => ({ topic: s.topic, date: s.postedOn })),
  };
}
