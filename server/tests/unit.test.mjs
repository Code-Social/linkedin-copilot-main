import test from "node:test";
import assert from "node:assert/strict";

import { tokenize, excerpt, cosine, findMostSimilar, computeStats } from "../dist/voice.js";
import { parseBulkPosts } from "../dist/parsers.js";
import {
  SampleInput,
  IdeaInput,
  DraftInput,
  DraftPatchInput,
  BulkSamplesInput,
} from "../dist/schemas.js";
import { parseBulkPosts as parseClientBulkPosts } from "../../client/src/lib/parsers.ts";

test("tokenize normalizes text, removes URLs, punctuation, short words, and stop words", () => {
  assert.deepEqual(tokenize("The QUICK fox, and a dog! https://example.com/page #AI +++"), ["quick", "fox", "dog", "#ai", "+++"]);
});

test("excerpt collapses whitespace and truncates long content", () => {
  assert.equal(excerpt("  hello\n   world  "), "hello world");
  const long = "x".repeat(180);
  assert.equal(excerpt(long), `${"x".repeat(157)}...`);
  assert.equal(excerpt(long).length, 160);
});

test("cosine computes frequency-vector similarity and handles empty inputs", () => {
  assert.ok(Math.abs(cosine(["a", "a", "b"], ["a", "a", "b"]) - 1) < 1e-12);
  assert.equal(cosine(["a"], ["b"]), 0);
  assert.equal(cosine([], []), 0);
});

test("findMostSimilar applies threshold, exclusion, and short-query guard", () => {
  const docs = [
    { id: "one", kind: "sample", text: "Building reliable software systems with thoughtful tests" },
    { id: "two", kind: "post", text: "Reliable software systems are useful for thoughtful engineering teams" },
  ];
  assert.equal(findMostSimilar("reliable software systems thoughtful tests", docs, { threshold: 0.1 })?.id, "one");
  assert.equal(findMostSimilar("reliable software systems thoughtful tests", docs, { threshold: 1.01 }), null);
  assert.equal(findMostSimilar("reliable software systems thoughtful tests", docs, { excludeId: "one", threshold: 0.1 })?.id, "two");
  assert.equal(findMostSimilar("the and of", docs), null);
});

test("computeStats handles empty input", () => {
  assert.deepEqual(computeStats([]), {
    sampleCount: 0,
    avgWords: 0,
    avgSentenceWords: 0,
    avgParagraphLines: 0,
    emojiPerPost: 0,
    emDashPerPost: 0,
    questionEndingRate: 0,
    hashtagPerPost: 0,
    topWords: [],
    openingWords: [],
  });
});

test("computeStats counts averages, emoji, em dashes, hashtags, question endings, and frequent words", () => {
  const stats = computeStats([
    "Hello world 👋 — building #AI tools?",
    "Hello world 👋 — learning #AI tools!",
  ]);
  assert.equal(stats.sampleCount, 2);
  assert.equal(stats.avgWords, 7);
  assert.equal(stats.avgSentenceWords, 7);
  assert.equal(stats.avgParagraphLines, 1);
  assert.equal(stats.emojiPerPost, 1);
  assert.equal(stats.emDashPerPost, 1);
  assert.equal(stats.hashtagPerPost, 1);
  assert.equal(stats.questionEndingRate, 0.5);
  assert.ok(stats.topWords.includes("hello"));
  assert.ok(stats.openingWords.includes("hello world"));
});

test("server and client bulk parsers split, trim, and discard snippets of 20 characters or fewer", () => {
  const raw = "  First post has enough characters\n---\n short \n --- \nSecond post also has enough characters  ";
  const expected = ["First post has enough characters", "Second post also has enough characters"];
  assert.deepEqual(parseBulkPosts(raw), expected);
  assert.deepEqual(parseClientBulkPosts(raw), expected);
  assert.deepEqual(parseBulkPosts("12345678901234567890\n---\n123456789012345678901"), ["123456789012345678901"]);
});

test("SampleInput accepts valid payloads and rejects blank text or fractional metrics", () => {
  assert.equal(SampleInput.safeParse({ text: "A valid sample" }).success, true);
  assert.equal(SampleInput.safeParse({ text: "  " }).success, false);
  assert.equal(SampleInput.safeParse({ text: "Valid", reactions: 1.5 }).success, false);
});

test("IdeaInput validates required title and enum fields", () => {
  assert.equal(IdeaInput.safeParse({ title: "A useful idea" }).success, true);
  assert.equal(IdeaInput.safeParse({ title: "  " }).success, false);
  assert.equal(IdeaInput.safeParse({ title: "Idea", priority: "urgent" }).success, false);
});

test("DraftInput and DraftPatchInput validate draft payloads", () => {
  assert.equal(DraftInput.safeParse({ body: "Draft body" }).success, true);
  assert.equal(DraftInput.safeParse({ body: 42 }).success, false);
  assert.equal(DraftPatchInput.safeParse({ status: "posted", postedAt: "2026-12-14T10:00:00.000Z" }).success, true);
  assert.equal(DraftPatchInput.safeParse({ status: "unknown" }).success, false);
});

test("BulkSamplesInput accepts text and rejects non-string payloads", () => {
  assert.equal(BulkSamplesInput.safeParse({ text: "one post" }).success, true);
  assert.equal(BulkSamplesInput.safeParse({ text: 42 }).success, false);
});
