import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createServer } from "node:http";

let tempDir;
let server;
let baseUrl;
let ideasService;
let draftsService;
let samplesService;
let workspaceService;

before(async () => {
  tempDir = await mkdtemp(path.join(os.tmpdir(), "linkedin-copilot-tests-"));
  process.env.DATABASE_PATH = path.join(tempDir, "isolated.sqlite");
  process.env.CORS_ORIGIN = "https://test.example";
  [ideasService, draftsService, samplesService, workspaceService] = await Promise.all([
    import("../dist/services/ideas.service.js"),
    import("../dist/services/drafts.service.js"),
    import("../dist/services/samples.service.js"),
    import("../dist/services/workspace.service.js"),
  ]);
  const { dispatchRequest } = await import("../dist/router.js");
  server = createServer((req, res) => void dispatchRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (tempDir) await rm(tempDir, { recursive: true, force: true });
  delete process.env.DATABASE_PATH;
  delete process.env.CORS_ORIGIN;
});

async function request(route, options = {}) {
  const response = await fetch(`${baseUrl}${route}`, options);
  const text = await response.text();
  return { response, body: text ? JSON.parse(text) : null };
}

test("service rules synchronize ideas and drafts, unlink deleted ideas, and timestamp posted drafts", async () => {
  const idea = await ideasService.createIdea({ title: "Service integration idea", status: "idea" });
  const draft = await draftsService.createDraft({ body: "A linked draft body", ideaId: idea.id });
  assert.equal((await ideasService.listIdeas()).find((item) => item.id === idea.id).status, "drafting");

  const posted = await draftsService.updateDraft(draft.id, { status: "posted" });
  assert.ok(posted.postedAt);
  assert.ok(Number.isFinite(Date.parse(posted.postedAt)));
  assert.equal((await ideasService.listIdeas()).find((item) => item.id === idea.id).status, "posted");

  await ideasService.deleteIdea(idea.id);
  const editorData = await draftsService.getDraftEditorData(draft.id);
  assert.equal(editorData.draft.ideaId, null);
});

test("sample bulk creation reports the number of accepted posts and voice report compares two exact samples", async () => {
  const bulk = await samplesService.createSamplesBulk(
    "This first sample contains enough characters to pass.\n---\nThis second sample contains enough characters too.",
  );
  assert.equal(bulk.created, 2);
  await samplesService.createSample({ text: "An exact favorite sample with enough words", feedback: "exact" });
  await samplesService.createSample({ text: "Another exact favorite sample with enough words", feedback: "exact" });
  const report = await workspaceService.getVoiceReport();
  assert.equal(report.favoriteCount, 2);
  assert.ok(report.favStats);
  assert.equal(report.favStats.sampleCount, 2);
});

test("HTTP health, CORS preflight, and API read endpoints respond correctly", async () => {
  const health = await request("/health");
  assert.equal(health.response.status, 200);
  assert.deepEqual(health.body, { ok: true });
  assert.equal(health.response.headers.get("access-control-allow-origin"), "https://test.example");

  const preflight = await fetch(`${baseUrl}/api/ideas`, { method: "OPTIONS" });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-methods")?.includes("OPTIONS"), true);

  for (const route of ["/api/ideas", "/api/drafts", "/api/samples", "/api/counts", "/api/dashboard", "/api/voice", "/api/calendar"]) {
    const result = await request(route);
    assert.equal(result.response.status, 200, route);
  }
});

test("HTTP CRUD endpoints cover ideas, drafts, and samples", async () => {
  const ideaResult = await request("/api/ideas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "HTTP created idea" }),
  });
  assert.equal(ideaResult.response.status, 200);
  const ideaId = ideaResult.body.id;

  const ideaPatch = await request(`/api/ideas/${ideaId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Updated HTTP idea" }),
  });
  assert.equal(ideaPatch.body.title, "Updated HTTP idea");

  const draftResult = await request("/api/drafts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ body: "HTTP created draft", ideaId }),
  });
  assert.equal(draftResult.response.status, 200);
  const draftId = draftResult.body.id;
  assert.equal((await request(`/api/drafts/${draftId}`)).response.status, 200);
  const draftPatch = await request(`/api/drafts/${draftId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status: "ready" }),
  });
  assert.equal(draftPatch.body.status, "ready");

  const sampleResult = await request("/api/samples", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "HTTP sample with enough content" }),
  });
  assert.equal(sampleResult.response.status, 200);
  const sampleId = sampleResult.body.id;

  const bulkResult = await request("/api/samples/bulk", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "First bulk sample has enough content.\n---\nSecond bulk sample has enough content." }),
  });
  assert.equal(bulkResult.body.created, 2);

  assert.equal((await request(`/api/samples/${sampleId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "Updated HTTP sample with enough content" }),
  })).response.status, 200);

  for (const route of [`/api/samples/${sampleId}`, `/api/drafts/${draftId}`, `/api/ideas/${ideaId}`]) {
    const deleted = await request(route, { method: "DELETE" });
    assert.equal(deleted.response.status, 200, route);
  }
});

test("HTTP reports validation errors, malformed JSON, missing routes, and oversized bodies", async () => {
  const invalid = await request("/api/ideas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: " " }),
  });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.body.error, "Invalid input");

  const malformed = await request("/api/ideas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not-json",
  });
  assert.equal(malformed.response.status, 400);
  assert.equal(malformed.body.error, "Invalid JSON body");

  const missing = await request("/api/does-not-exist");
  assert.equal(missing.response.status, 404);

  const oversized = await request("/api/samples", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "x".repeat(1_048_600) }),
  });
  assert.equal(oversized.response.status, 413);
});

test("concurrent partial PATCH updates preserve unrelated fields across drafts, ideas, and samples", async () => {
  const idea = await ideasService.createIdea({ title: "Original idea", scheduledFor: null });
  const draft = await draftsService.createDraft({ title: "Original draft", body: "Original body", scheduledFor: null });
  const sample = await samplesService.createSample({ text: "Sample text with enough content", topic: "Old", notes: "Initial" });

  await Promise.all([
    request(`/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Renamed idea" }),
    }),
    request(`/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ scheduledFor: "2026-12-30" }),
    }),
    request(`/api/drafts/${draft.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Renamed draft" }),
    }),
    request(`/api/drafts/${draft.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ scheduledFor: "2026-12-31" }),
    }),
    request(`/api/samples/${sample.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: "Engineering" }),
    }),
    request(`/api/samples/${sample.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ notes: "Updated note" }),
    }),
  ]);

  const updatedIdea = (await ideasService.listIdeas()).find((i) => i.id === idea.id);
  assert.equal(updatedIdea.title, "Renamed idea");
  assert.equal(updatedIdea.scheduledFor, "2026-12-30");

  const updatedDraft = (await draftsService.getDraftEditorData(draft.id)).draft;
  assert.equal(updatedDraft.title, "Renamed draft");
  assert.equal(updatedDraft.scheduledFor, "2026-12-31");
  assert.equal(updatedDraft.body, "Original body");

  const updatedSample = (await samplesService.listSamples()).find((s) => s.id === sample.id);
  assert.equal(updatedSample.topic, "Engineering");
  assert.equal(updatedSample.notes, "Updated note");

  const missingPatch = await request("/api/drafts/nonexistent-id", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Nope" }),
  });
  assert.equal(missingPatch.response.status, 404);
});

test("db.transaction rolls back multi-step writes on failure and commits on success", async () => {
  const { db } = await import("../dist/db.js");
  const ideasRepo = await import("../dist/repositories/ideas.repo.js");
  const samplesRepo = await import("../dist/repositories/samples.repo.js");

  const idea = await ideasService.createIdea({ title: "Rollback idea" });
  const draft = await draftsService.createDraft({ body: "Linked draft for rollback test", ideaId: idea.id });
  const beforeSamples = (await samplesService.listSamples()).length;

  await assert.rejects(
    () =>
      db.transaction(async () => {
        await ideasRepo.deleteIdea(idea.id);
        throw new Error("Simulated failure after delete");
      }),
    /Simulated failure after delete/,
  );

  assert.ok((await ideasService.listIdeas()).some((i) => i.id === idea.id));

  await assert.rejects(
    () =>
      db.transaction(async () => {
        await samplesRepo.createSample({ text: "Sample inside failing transaction" });
        throw new Error("Simulated bulk failure");
      }),
    /Simulated bulk failure/,
  );

  assert.equal((await samplesService.listSamples()).length, beforeSamples);

  assert.equal(await ideasService.deleteIdea(idea.id), true);
  assert.equal((await draftsService.getDraftEditorData(draft.id)).draft.ideaId, null);
});
