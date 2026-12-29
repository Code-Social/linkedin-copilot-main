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
let db;

before(async () => {
  tempDir = await mkdtemp(path.join(os.tmpdir(), "linkedin-copilot-tests-"));
  process.env.DATABASE_PATH = path.join(tempDir, "isolated.sqlite");
  process.env.CORS_ORIGIN = "https://test.example";
  [ideasService, draftsService, samplesService, workspaceService, { db }] = await Promise.all([
    import("../dist/services/ideas.service.js"),
    import("../dist/services/drafts.service.js"),
    import("../dist/services/samples.service.js"),
    import("../dist/services/workspace.service.js"),
    import("../dist/db.js"),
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
  const idea = await ideasService.createIdea({ title: "Concurrent idea", status: "idea" });
  const [ideaA, ideaB] = await Promise.all([
    ideasService.updateIdea(idea.id, { title: "Renamed idea", tags: ["atomic"] }),
    ideasService.updateIdea(idea.id, { scheduledFor: "2026-12-20", notes: "Keep me" }),
  ]);
  assert.ok(ideaA && ideaB);
  const finalIdea = (await ideasService.listIdeas()).find((i) => i.id === idea.id);
  assert.equal(finalIdea.title, "Renamed idea");
  assert.deepEqual(finalIdea.tags, ["atomic"]);
  assert.equal(finalIdea.scheduledFor, "2026-12-20");
  assert.equal(finalIdea.notes, "Keep me");

  const draft = await draftsService.createDraft({ title: "Concurrent draft", body: "Initial body", ideaId: idea.id });
  const [draftA, draftB] = await Promise.all([
    draftsService.updateDraft(draft.id, { body: "Edited body" }),
    draftsService.updateDraft(draft.id, { scheduledFor: "2026-12-25" }),
  ]);
  assert.ok(draftA && draftB);
  const finalDraft = (await draftsService.getDraftEditorData(draft.id)).draft;
  assert.equal(finalDraft.body, "Edited body");
  assert.equal(finalDraft.scheduledFor, "2026-12-25");

  const posted = await draftsService.updateDraft(draft.id, { status: "posted" });
  const firstPostedAt = posted.postedAt;
  assert.ok(firstPostedAt);
  const postedAgain = await draftsService.updateDraft(draft.id, { status: "posted", title: "Final title" });
  assert.equal(postedAgain.postedAt, firstPostedAt);
  assert.equal(postedAgain.title, "Final title");

  const sample = await samplesService.createSample({ text: "Concurrent sample with enough words" });
  const [sampleA, sampleB] = await Promise.all([
    samplesService.updateSample(sample.id, { topic: "AI" }),
    samplesService.updateSample(sample.id, { feedback: "like", notes: "Good hook" }),
  ]);
  assert.ok(sampleA && sampleB);
  const finalSample = (await samplesService.listSamples()).find((s) => s.id === sample.id);
  assert.equal(finalSample.topic, "AI");
  assert.equal(finalSample.feedback, "like");
  assert.equal(finalSample.notes, "Good hook");
});

test("multi-step writes roll back cleanly when a statement fails inside a transaction", async () => {
  const idea = await ideasService.createIdea({ title: "Rollback idea", status: "idea" });
  const draft = await draftsService.createDraft({ body: "Linked draft for rollback", ideaId: idea.id });

  await db.run(
    `CREATE TRIGGER fail_unlink_drafts BEFORE UPDATE OF idea_id ON drafts
     WHEN OLD.id = '${draft.id}'
     BEGIN SELECT RAISE(ABORT, 'simulated unlink failure'); END`,
  );
  try {
    await assert.rejects(() => ideasService.deleteIdea(idea.id), /simulated unlink failure/);
  } finally {
    await db.run("DROP TRIGGER IF EXISTS fail_unlink_drafts");
  }

  assert.ok((await ideasService.listIdeas()).find((i) => i.id === idea.id));
  assert.equal((await draftsService.getDraftEditorData(draft.id)).draft.ideaId, idea.id);

  const beforeCount = (await samplesService.listSamples()).length;
  await db.run(
    `CREATE TRIGGER fail_second_sample BEFORE INSERT ON samples
     WHEN NEW.text LIKE '%BOOM_ROLLBACK%'
     BEGIN SELECT RAISE(ABORT, 'simulated bulk insert failure'); END`,
  );
  try {
    await assert.rejects(
      () =>
        samplesService.createSamplesBulk(
          "Valid first bulk sample that should roll back cleanly.\n---\nSecond sample containing BOOM_ROLLBACK marker.",
        ),
      /simulated bulk insert failure/,
    );
  } finally {
    await db.run("DROP TRIGGER IF EXISTS fail_second_sample");
  }

  assert.equal((await samplesService.listSamples()).length, beforeCount);
});
