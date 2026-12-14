/** Splits bulk-pasted posts separated by `---` lines and filters out empty/too-short snippets. */
export function parseBulkPosts(raw: string): string[] {
  return raw
    .split(/^\s*-{3,}\s*$/m)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);
}
