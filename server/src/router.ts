import type { IncomingMessage, ServerResponse } from "node:http";
import { handle, HttpError, parseBody, sendJson, type RouteHandler } from "./http.js";
import { BulkSamplesInput, DraftInput, DraftPatchInput, IdeaInput, SampleInput } from "./schemas.js";
import * as draftsService from "./services/drafts.service.js";
import * as ideasService from "./services/ideas.service.js";
import * as samplesService from "./services/samples.service.js";
import * as workspaceService from "./services/workspace.service.js";

interface RouteEntry {
  method: string;
  segments: string[];
  handler: (ctx: { req: IncomingMessage; res: ServerResponse; params: Record<string, string> }) => Promise<void>;
}

const routes: RouteEntry[] = [];

function register(method: string, pattern: string, fn: RouteHandler) {
  routes.push({
    method,
    segments: pattern.split("/").filter(Boolean),
    handler: handle(fn),
  });
}

register("GET", "/health", async () => ({ ok: true }));

register("GET", "/api/counts", async () => workspaceService.getWorkspaceCounts());
register("GET", "/api/dashboard", async () => workspaceService.getDashboardSummary());
register("GET", "/api/voice", async () => workspaceService.getVoiceReport());
register("GET", "/api/calendar", async () => workspaceService.getCalendarData());

register("GET", "/api/ideas", async () => ideasService.listIdeas());
register("POST", "/api/ideas", async ({ req }) => {
  const i = await parseBody(req, IdeaInput);
  return ideasService.createIdea({
    ...i,
    description: i.description ?? null,
    category: i.category ?? null,
    notes: i.notes ?? null,
    hook: i.hook ?? null,
    scheduledFor: i.scheduledFor ?? null,
  });
});
register("PATCH", "/api/ideas/:id", async ({ req, params }) => {
  const updated = await ideasService.updateIdea(params.id, (await parseBody(req, IdeaInput.partial())) as never);
  if (!updated) throw new HttpError(404, "Idea not found");
  return updated;
});
register("DELETE", "/api/ideas/:id", async ({ params }) => {
  if (!(await ideasService.deleteIdea(params.id))) throw new HttpError(404, "Idea not found");
  return { ok: true };
});

register("GET", "/api/drafts", async () => draftsService.listDrafts());
register("POST", "/api/drafts", async ({ req }) => {
  const d = await parseBody(req, DraftInput);
  return draftsService.createDraft({
    ...d,
    ideaId: d.ideaId ?? null,
    category: d.category ?? null,
    scheduledFor: d.scheduledFor ?? null,
  });
});
register("GET", "/api/drafts/:id", async ({ params }) => {
  const data = await draftsService.getDraftEditorData(params.id);
  if (!data) throw new HttpError(404, "Draft not found");
  return data;
});
register("PATCH", "/api/drafts/:id", async ({ req, params }) => {
  const updated = await draftsService.updateDraft(params.id, (await parseBody(req, DraftPatchInput)) as never);
  if (!updated) throw new HttpError(404, "Draft not found");
  return updated;
});
register("DELETE", "/api/drafts/:id", async ({ params }) => {
  if (!(await draftsService.deleteDraft(params.id))) throw new HttpError(404, "Draft not found");
  return { ok: true };
});

register("GET", "/api/samples", async () => samplesService.listSamples());
register("POST", "/api/samples", async ({ req }) => {
  return samplesService.createSample(await parseBody(req, SampleInput));
});
register("POST", "/api/samples/bulk", async ({ req }) => {
  const { text } = await parseBody(req, BulkSamplesInput);
  return samplesService.createSamplesBulk(text);
});
register("PATCH", "/api/samples/:id", async ({ req, params }) => {
  const updated = await samplesService.updateSample(params.id, await parseBody(req, SampleInput.partial()));
  if (!updated) throw new HttpError(404, "Sample not found");
  return updated;
});
register("DELETE", "/api/samples/:id", async ({ params }) => {
  if (!(await samplesService.deleteSample(params.id))) throw new HttpError(404, "Sample not found");
  return { ok: true };
});

function matchRoute(method: string, pathname: string): { entry: RouteEntry; params: Record<string, string> } | null {
  const pathSegments = pathname.split("/").filter(Boolean);
  for (const entry of routes) {
    if (entry.method !== method) continue;
    if (entry.segments.length !== pathSegments.length) continue;
    const params: Record<string, string> = {};
    let matched = true;
    for (let i = 0; i < entry.segments.length; i++) {
      const seg = entry.segments[i];
      const actual = pathSegments[i];
      if (seg.startsWith(":")) {
        try {
          params[seg.slice(1)] = decodeURIComponent(actual);
        } catch {
          throw new HttpError(400, "Malformed URL encoding");
        }
      } else if (seg !== actual) {
        matched = false;
        break;
      }
    }
    if (matched) return { entry, params };
  }
  return null;
}

export async function dispatchRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const origin = process.env.CORS_ORIGIN || "http://localhost:3000";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  let match: ReturnType<typeof matchRoute>;
  try {
    match = matchRoute(req.method || "GET", url.pathname);
  } catch (err) {
    if (err instanceof HttpError) {
      sendJson(res, err.status, { error: err.message });
      return;
    }
    throw err;
  }
  if (!match) {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  await match.entry.handler({ req, res, params: match.params });
}
