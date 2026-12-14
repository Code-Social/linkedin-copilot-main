import { z } from "zod";

export const IdeaStatus = z.enum(["idea", "drafting", "needs_work", "ready", "posted", "archived"]);
export const DraftStatus = z.enum(["drafting", "needs_work", "ready", "posted", "archived"]);
export const Status = IdeaStatus;

const nonEmptyString = z.string().trim().min(1);
const isoDate = z.iso.date();

export const SampleInput = z.object({
  text: nonEmptyString,
  postedOn: isoDate.nullish(),
  topic: nonEmptyString.nullish(),
  reactions: z.number().int().min(0).nullish(),
  comments: z.number().int().min(0).nullish(),
  reposts: z.number().int().min(0).nullish(),
  feedback: z.enum(["exact", "like", "not"]).nullish(),
  notes: z.string().nullish(),
});

export const IdeaInput = z.object({
  title: nonEmptyString,
  description: z.string().nullish(),
  category: nonEmptyString.nullish(),
  status: IdeaStatus.optional(),
  notes: z.string().nullish(),
  hook: z.string().nullish(),
  links: z.array(z.url({ protocol: /^https?$/ })).optional(),
  tags: z.array(nonEmptyString).optional(),
  priority: z.enum(["high", "medium", "low"]).optional(),
  scheduledFor: isoDate.nullish(),
});

export const DraftInput = z.object({
  title: nonEmptyString.optional(),
  body: z.string(),
  ideaId: nonEmptyString.nullish(),
  category: nonEmptyString.nullish(),
  status: DraftStatus.optional(),
  scheduledFor: isoDate.nullish(),
});

export const DraftPatchInput = DraftInput.partial().extend({
  postedAt: z.iso.datetime().nullish(),
});

export const BulkSamplesInput = z.object({
  text: nonEmptyString,
});
