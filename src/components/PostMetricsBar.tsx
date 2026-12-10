"use client";

import { useState, type ReactNode } from "react";

const LINKEDIN_MAX_CHARS = 3000;
const LINKEDIN_WARN_CHARS = 2700;
const LINKEDIN_HOOK_LIMIT = 210;

const countWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).length;

export function PostMetricsBar({
  text,
  action,
  className = "",
}: {
  text: string;
  action?: ReactNode;
  className?: string;
}) {
  const [showFoldPreview, setShowFoldPreview] = useState(false);

  const chars = text.length;
  const words = countWords(text);
  const remaining = LINKEDIN_MAX_CHARS - chars;
  const hookExcess = Math.max(0, chars - LINKEDIN_HOOK_LIMIT);

  const isOverLimit = chars > LINKEDIN_MAX_CHARS;
  const isNearLimit = chars >= LINKEDIN_WARN_CHARS && !isOverLimit;

  const hookStatus =
    chars === 0
      ? {
          badgeClass: "bg-zinc-100 text-ink-faint",
          label: `Hook: 0 / ${LINKEDIN_HOOK_LIMIT} chars`,
        }
      : chars <= LINKEDIN_HOOK_LIMIT
        ? {
            badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200",
            label: `Hook fits: ${chars} / ${LINKEDIN_HOOK_LIMIT} chars`,
          }
        : {
            badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
            label: `Fold at 210 chars (+${hookExcess} hidden)`,
          };

  const previewText = text.slice(0, LINKEDIN_HOOK_LIMIT);

  return (
    <div className={`text-xs ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={
              isOverLimit
                ? "font-medium text-red-600"
                : isNearLimit
                  ? "font-medium text-amber-700"
                  : "text-ink-faint"
            }
          >
            {chars.toLocaleString()} / {LINKEDIN_MAX_CHARS.toLocaleString()} chars ·{" "}
            {words.toLocaleString()} {words === 1 ? "word" : "words"}
            {isOverLimit &&
              ` (${Math.abs(remaining).toLocaleString()} over limit)`}
            {isNearLimit && ` (${remaining.toLocaleString()} left)`}
          </span>

          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${hookStatus.badgeClass}`}
          >
            {hookStatus.label}
          </span>

          {chars > 0 && (
            <button
              type="button"
              onClick={() => setShowFoldPreview((prev) => !prev)}
              className="text-ink-faint underline-offset-2 hover:text-ink hover:underline"
            >
              {showFoldPreview ? "Hide fold preview" : "Preview fold"}
            </button>
          )}
        </div>

        {action && <div>{action}</div>}
      </div>

      {showFoldPreview && chars > 0 && (
        <div className="mt-2 rounded-md border border-line bg-zinc-50/70 p-2.5 text-xs text-ink-soft">
          <p className="mb-1 font-medium text-ink-faint">
            Visible before &ldquo;...see more&rdquo;:
          </p>
          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {previewText}
            {chars > LINKEDIN_HOOK_LIMIT && (
              <span className="ml-1 font-medium text-ink-faint">
                ...see more
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}