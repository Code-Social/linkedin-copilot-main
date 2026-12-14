/**
 * Splits bulk-pasted posts separated by a line containing at least three hyphens.
 * Keep this implementation shared so client previews match server persistence.
 */
export function parseBulkPosts(raw: string): string[] {
  return raw
    .split(/^\s*-{3,}\s*$/m)
    .map((post) => post.trim())
    .filter((post) => post.length > 20);
}
