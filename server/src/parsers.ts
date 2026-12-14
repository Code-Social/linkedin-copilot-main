export function parseBulkPosts(raw: string): string[] {
  return raw
    .split(/^\s*-{3,}\s*$/m)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);
}
