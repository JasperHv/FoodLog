import type { DayEntry, EntryStatus } from "@lib/supabase/api/types"
import { setEntryStatusInList } from "../entry-status/set-entry-status-in-list"

export type LogEntriesState = {
  /** The last loaded day, tagged with its date so another day's entries are never shown. */
  loaded: { date: string; entries: DayEntry[] } | null
  /** The last load failed. Cleared when the next load starts. */
  error: Error | null
  /** Entries whose status change or delete is being saved. */
  pendingIds: ReadonlySet<string>
  /** The day each pending entry belongs to, so a save only holds back fetches of its own day. */
  pendingDates: ReadonlyMap<string, string>
  /**
   * Per day, the ids of its entries in their original order, including entries
   * whose delete is still saving. Set by the first pending delete of that day and
   * dropped when nothing is saving on it; a failed delete is put back by it.
   */
  orderIds: Readonly<Record<string, readonly string[]>>
  /** The last status change failed. Cleared when the next one starts. */
  toggleError: Error | null
  /** The last delete failed. Cleared when the next one starts. */
  deleteError: Error | null
}

export const initialLogEntriesState: LogEntriesState = {
  loaded: null,
  error: null,
  pendingIds: new Set(),
  pendingDates: new Map(),
  orderIds: {},
  toggleError: null,
  deleteError: null,
}

export type LogEntriesAction =
  | { type: "fetchStarted" }
  | { type: "fetchSucceeded"; date: string; entries: DayEntry[] }
  | { type: "fetchFailed"; error: Error }
  | { type: "toggleStarted"; date: string; id: string; status: EntryStatus }
  | {
      type: "toggleFailed"
      date: string
      id: string
      previous: EntryStatus
      error: Error
    }
  | { type: "toggleEnded"; id: string }
  | { type: "deleteStarted"; date: string; id: string }
  | {
      type: "deleteFailed"
      date: string
      entry: DayEntry
      error: Error
    }
  | { type: "deleteEnded"; id: string }

/** Changes one entry of the loaded list, if the loaded day is `date`. */
function withStatus(
  state: LogEntriesState,
  date: string,
  id: string,
  status: EntryStatus,
): LogEntriesState["loaded"] {
  const { loaded } = state
  if (!loaded || loaded.date !== date) return loaded
  return {
    ...loaded,
    entries: setEntryStatusInList(loaded.entries, id, status),
  }
}

/** Changes the loaded list, if the loaded day is `date`. */
function withEntries(
  state: LogEntriesState,
  date: string,
  change: (entries: DayEntry[]) => DayEntry[],
): LogEntriesState["loaded"] {
  const { loaded } = state
  if (!loaded || loaded.date !== date) return loaded
  return { ...loaded, entries: change(loaded.entries) }
}

/** Marks an entry as saving, on the day it belongs to. */
function startPending(state: LogEntriesState, id: string, date: string) {
  return {
    pendingIds: new Set(state.pendingIds).add(id),
    pendingDates: new Map(state.pendingDates).set(id, date),
  }
}

/**
 * Puts a deleted entry back where it was. Other deletes may still be saving, so
 * the entry goes after the nearest entry that came before it in `order` and is
 * still in the list, or first if there is none.
 */
function reinsert(
  entries: DayEntry[],
  entry: DayEntry,
  order: readonly string[],
): DayEntry[] {
  if (entries.some((e) => e.id === entry.id)) return entries
  const at = order.indexOf(entry.id ?? "")
  for (let i = at - 1; i >= 0; i--) {
    const index = entries.findIndex((e) => e.id === order[i])
    if (index >= 0) {
      return [
        ...entries.slice(0, index + 1),
        entry,
        ...entries.slice(index + 1),
      ]
    }
  }
  return [entry, ...entries]
}

/**
 * How a day's entries change. The rules that matter:
 * - A status change shows at once (`toggleStarted`) and is undone if saving
 *   fails (`toggleFailed`).
 * - A delete removes the entry at once (`deleteStarted`) and puts it back at its
 *   old place if saving fails (`deleteFailed`).
 * - Fetched entries are ignored while a status change or delete is saving on
 *   that same day: they may predate the change and would flip the checkbox back
 *   or bring a deleted entry back. A save on another day holds nothing back. The
 *   caller refetches once the last one ends.
 */
export function logEntriesReducer(
  state: LogEntriesState,
  action: LogEntriesAction,
): LogEntriesState {
  switch (action.type) {
    case "fetchStarted":
      return { ...state, error: null }

    case "fetchSucceeded":
      if ([...state.pendingDates.values()].includes(action.date)) return state
      return {
        ...state,
        loaded: { date: action.date, entries: action.entries },
      }

    case "fetchFailed":
      return { ...state, error: action.error }

    case "toggleStarted":
      return {
        ...state,
        loaded: withStatus(state, action.date, action.id, action.status),
        ...startPending(state, action.id, action.date),
        toggleError: null,
      }

    case "toggleFailed":
      return {
        ...state,
        loaded: withStatus(state, action.date, action.id, action.previous),
        toggleError: action.error,
      }

    case "toggleEnded":
    case "deleteEnded": {
      const pendingIds = new Set(state.pendingIds)
      pendingIds.delete(action.id)
      const pendingDates = new Map(state.pendingDates)
      pendingDates.delete(action.id)
      return {
        ...state,
        pendingIds,
        pendingDates,
        orderIds: Object.fromEntries(
          Object.entries(state.orderIds).filter(([date]) =>
            [...pendingDates.values()].includes(date),
          ),
        ),
      }
    }

    case "deleteStarted":
      return {
        ...state,
        loaded: withEntries(state, action.date, (entries) =>
          entries.filter((entry) => entry.id !== action.id),
        ),
        ...startPending(state, action.id, action.date),
        orderIds:
          action.date in state.orderIds || state.loaded?.date !== action.date
            ? state.orderIds
            : {
                ...state.orderIds,
                [action.date]: state.loaded.entries.flatMap((e) =>
                  e.id ? [e.id] : [],
                ),
              },
        deleteError: null,
      }

    case "deleteFailed":
      return {
        ...state,
        loaded: withEntries(state, action.date, (entries) =>
          reinsert(entries, action.entry, state.orderIds[action.date] ?? []),
        ),
        deleteError: action.error,
      }
  }
}
