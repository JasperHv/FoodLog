import type { DayEntry, EntryStatus } from "@lib/supabase/api/types"
import { setEntryStatusInList } from "../entry-status/set-entry-status-in-list"

export type LogEntriesState = {
  /** The last loaded day, tagged with its date so another day's entries are never shown. */
  loaded: { date: string; entries: DayEntry[] } | null
  /** The last load failed. Cleared when the next load starts. */
  error: Error | null
  /** Entries whose status change is being saved. */
  pendingIds: ReadonlySet<string>
  /** The last status change failed. Cleared when the next one starts. */
  toggleError: Error | null
}

export const initialLogEntriesState: LogEntriesState = {
  loaded: null,
  error: null,
  pendingIds: new Set(),
  toggleError: null,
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

/**
 * How a day's entries change. The rules that matter:
 * - A status change shows at once (`toggleStarted`) and is undone if saving
 *   fails (`toggleFailed`).
 * - Fetched entries are ignored while any status change is saving: they may
 *   predate the change and would flip the checkbox back. The caller refetches
 *   once the last one ends.
 */
export function logEntriesReducer(
  state: LogEntriesState,
  action: LogEntriesAction,
): LogEntriesState {
  switch (action.type) {
    case "fetchStarted":
      return { ...state, error: null }

    case "fetchSucceeded":
      if (state.pendingIds.size > 0) return state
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
        pendingIds: new Set(state.pendingIds).add(action.id),
        toggleError: null,
      }

    case "toggleFailed":
      return {
        ...state,
        loaded: withStatus(state, action.date, action.id, action.previous),
        toggleError: action.error,
      }

    case "toggleEnded": {
      const pendingIds = new Set(state.pendingIds)
      pendingIds.delete(action.id)
      return { ...state, pendingIds }
    }
  }
}
