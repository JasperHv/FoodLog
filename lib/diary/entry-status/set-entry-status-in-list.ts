import type { EntryStatus } from "@lib/supabase/api/types"

/**
 * Returns a new list in which one entry has the given status. Everything else is
 * copied unchanged, and the list you pass in is not modified (React state must
 * be replaced, never edited in place). Used for the optimistic checkbox update
 * and, with the old status, to roll it back.
 * @param entries A day's entries.
 * @param id The ID of the entry to change.
 * @param status The new status.
 */
export function setEntryStatusInList<
  T extends { id: string | null; status: EntryStatus | null },
>(entries: readonly T[], id: string, status: EntryStatus): T[] {
  return entries.map((entry) =>
    entry.id === id ? { ...entry, status } : entry,
  )
}
