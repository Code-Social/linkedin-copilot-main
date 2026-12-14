import type { DashboardSummary, Draft, Idea, Sample, SimilarPost, VoiceReport, WorkspaceCounts } from "./types";

const serverBaseUrl = () =>
  (process.env.API_URL || process.env.SERVER_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/$/,
    "",
  );

export class BackendApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function fetchBackend<T>(path: string): Promise<T> {
  const base = serverBaseUrl();
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, { cache: "no-store" });
  } catch {
    throw new BackendApiError(503, `Cannot reach backend server at ${base}. Make sure the server is running.`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: string }).error || `Backend request failed (${res.status})`;
    throw new BackendApiError(res.status, message);
  }
  return data as T;
}

export const backendApi = {
  getCounts: () => fetchBackend<WorkspaceCounts>("/api/counts"),
  getDashboard: () => fetchBackend<DashboardSummary>("/api/dashboard"),
  getVoice: () => fetchBackend<VoiceReport>("/api/voice"),
  getCalendar: () =>
    fetchBackend<{ ideas: Idea[]; drafts: Draft[]; sampleTopics: { topic: string | null; date: string | null }[] }>(
      "/api/calendar",
    ),
  listIdeas: () => fetchBackend<Idea[]>("/api/ideas"),
  listDrafts: () => fetchBackend<Draft[]>("/api/drafts"),
  listSamples: () => fetchBackend<Sample[]>("/api/samples"),
  getDraftEditorData: async (
    id: string,
  ): Promise<{ draft: Draft; similar: SimilarPost | null; avgWords: number | null } | null> => {
    try {
      return await fetchBackend(`/api/drafts/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err instanceof BackendApiError && err.status === 404) return null;
      throw err;
    }
  },
};
