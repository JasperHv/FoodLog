/** What the comparator needs: the entry's creation time (ISO string), or null. */
type Timestamped = { created_at: string | null }

/**
 * Compare function for `Array.sort`: oldest entry first, an entry without a
 * timestamp last. ISO timestamps sort correctly as plain strings.
 */
export function sortByCreatedAt(a: Timestamped, b: Timestamped): number {
  if (a.created_at === b.created_at) return 0
  if (a.created_at == null) return 1
  if (b.created_at == null) return -1
  return a.created_at < b.created_at ? -1 : 1
}
