import type { IncomingMessage, ServerResponse } from "node:http";
import { ZodError, type z } from "zod";
import { ConfigError } from "./db.js";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export async function parseBody<S extends z.ZodType>(req: IncomingMessage, schema: S): Promise<z.infer<S>> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 1_048_576) throw new HttpError(413, "Request body too large");
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  const parsed = raw ? JSON.parse(raw) : {};
  return schema.parse(parsed);
}

export interface RouteContext {
  req: IncomingMessage;
  res: ServerResponse;
  params: Record<string, string>;
}

export type RouteHandler = (ctx: RouteContext) => Promise<unknown>;

export function handle(fn: RouteHandler) {
  return async (ctx: RouteContext) => {
    try {
      const out = await fn(ctx);
      if (!ctx.res.writableEnded) {
        sendJson(ctx.res, 200, out ?? { ok: true });
      }
    } catch (err) {
      if (err instanceof SyntaxError) {
        sendJson(ctx.res, 400, { error: "Invalid JSON body" });
        return;
      }
      if (err instanceof ZodError) {
        sendJson(ctx.res, 400, { error: "Invalid input", issues: err.issues });
        return;
      }
      if (err instanceof ConfigError) {
        sendJson(ctx.res, 503, { error: err.message });
        return;
      }
      if (err instanceof HttpError) {
        sendJson(ctx.res, err.status, { error: err.message });
        return;
      }
      console.error(err);
      sendJson(ctx.res, 500, { error: err instanceof Error ? err.message : "Something went wrong" });
    }
  };
}
