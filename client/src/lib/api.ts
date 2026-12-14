"use client";

import type { Draft, Feedback, Idea, Sample, WorkspaceCounts } from "@/lib/types";

const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export async function api<T = unknown>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE" = "GET",
  payload?: unknown,
): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: payload === undefined ? undefined : { "Content-Type": "application/json" },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: string }).error;
    if (message) throw new Error(message);
    if (res.status === 502 || res.status === 504) {
      throw new Error("The server took too long to respond. Try again in a moment.");
    }
    throw new Error(`Request failed (${res.status})`);
  }
  return data as T;
}

export const workspaceApi = {
  getCounts: () => api<WorkspaceCounts>("/api/counts"),
};

export const ideasApi = {
  create: (payload: Partial<Idea> & { title: string }) => api<Idea>("/api/ideas", "POST", payload),
  update: (id: string, payload: Partial<Idea>) => api<Idea>(`/api/ideas/${id}`, "PATCH", payload),
  remove: (id: string) => api(`/api/ideas/${id}`, "DELETE"),
};

export const draftsApi = {
  create: (payload: Partial<Draft> & { body: string }) => api<Draft>("/api/drafts", "POST", payload),
  update: (id: string, payload: Partial<Draft>) => api<Draft>(`/api/drafts/${id}`, "PATCH", payload),
  remove: (id: string) => api(`/api/drafts/${id}`, "DELETE"),
};

export const samplesApi = {
  create: (payload: Partial<Sample> & { text: string }) => api<Sample>("/api/samples", "POST", payload),
  createBulk: (text: string) => api<{ created: number }>("/api/samples/bulk", "POST", { text }),
  update: (id: string, payload: Partial<Sample> & { feedback?: Feedback }) => api<Sample>(`/api/samples/${id}`, "PATCH", payload),
  remove: (id: string) => api(`/api/samples/${id}`, "DELETE"),
};

export const fmtDate = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  iso ? new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString(undefined, opts) : "";

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function refreshWorkspaceCounts() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("workspace:refresh-counts"));
  }
}
