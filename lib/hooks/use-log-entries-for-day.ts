import { useSession } from "@lib/auth/SessionProvider"
import { subscribeToEntryChanges } from "@lib/diary/entry-changes/entry-changes"
import {
  initialLogEntriesState,
  logEntriesReducer,
} from "@lib/diary/log-entries-state/log-entries-state"
import {
  deleteLogEntry,
  getEntriesForDay,
  updateEntryStatus,
  type DayEntry,
  type EntryStatus,
} from "@lib/supabase/api"
import { EntryNotFoundError } from "@lib/supabase/errors"
import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useReducer, useRef } from "react"

/** How a `deleteEntry` ended: `ignored` means nothing was sent (already saving, or not shown). */
export type DeleteOutcome = "deleted" | "failed" | "ignored"

const toError = (e: unknown) => (e instanceof Error ? e : new Error(String(e)))

/**
 * The signed-in user's entries for one day (`YYYY-MM-DD`), and the eaten/planned
 * toggle and delete. What changes when is decided by `logEntriesReducer`; this hook loads
 * and saves.
 *
 * - Also reloads when an entry is saved on the edit screen, which can be after
 *   the diary got focus back.
 * - Loads when the screen is focused and when `date` changes. A refetch keeps
 *   the entries on screen: `isLoading` is true only until the first load of a day.
 * - Only the latest request may update state, so a quick day switch never shows
 *   another day's entries.
 * - `toggleEntry` changes the entry at once and saves in the background. A failed
 *   save puts back that entry's old status and sets `toggleError`. A saving entry
 *   ignores more taps (`pendingIds`), and when the last save ends the day is
 *   refetched once, quietly.
 * - `deleteEntry` removes the entry at once and saves in the background. A failed
 *   delete puts the entry back at its old place and sets `deleteError`. An entry
 *   that is already gone (`EntryNotFoundError`) counts as deleted. It shares
 *   `pendingIds` and the final quiet refetch with `toggleEntry`.
 */
export function useLogEntriesForDay(date: string) {
  const { session, isLoading: isSessionLoading } = useSession()
  const userId = session?.user.id

  const [state, dispatch] = useReducer(
    logEntriesReducer,
    initialLogEntriesState,
  )

  // Counts fetches; only the latest may update state. Also bumped on blur,
  // unmount and when a status change starts, so a response that was already on
  // its way is dropped.
  const latestRequest = useRef(0)
  // A ref next to the reducer's `pendingIds`: a double tap lands before the next
  // render, so state alone cannot tell that a save already started.
  const saving = useRef(new Set<string>())

  const fetchDay = useCallback(() => {
    if (!userId) return
    const requestId = ++latestRequest.current
    dispatch({ type: "fetchStarted" })

    getEntriesForDay(userId, date)
      .then((entries) => {
        if (requestId !== latestRequest.current) return
        dispatch({ type: "fetchSucceeded", date, entries })
      })
      .catch((e: unknown) => {
        if (requestId !== latestRequest.current) return
        dispatch({ type: "fetchFailed", error: toError(e) })
      })
  }, [userId, date])

  // The latest fetchDay, for a save that ends after the day has changed.
  const fetchDayRef = useRef(fetchDay)
  useEffect(() => {
    fetchDayRef.current = fetchDay
  }, [fetchDay])

  useEffect(() => subscribeToEntryChanges(() => fetchDayRef.current()), [])

  useFocusEffect(
    useCallback(() => {
      fetchDay()
      return () => {
        latestRequest.current++
      }
    }, [fetchDay]),
  )

  const toggleEntry = async (entry: DayEntry) => {
    const id = entry.id
    if (!id || !entry.status || saving.current.has(id)) return

    const previous = entry.status
    const status: EntryStatus = previous === "eaten" ? "planned" : "eaten"

    saving.current.add(id)
    latestRequest.current++ // drop any fetch that is on its way
    dispatch({ type: "toggleStarted", date, id, status })

    try {
      await updateEntryStatus(id, status)
    } catch (e) {
      dispatch({ type: "toggleFailed", date, id, previous, error: toError(e) })
    } finally {
      saving.current.delete(id)
      dispatch({ type: "toggleEnded", id })
      if (saving.current.size === 0) fetchDayRef.current()
    }
  }

  const deleteEntry = async (entry: DayEntry): Promise<DeleteOutcome> => {
    const id = entry.id
    if (!id || saving.current.has(id)) return "ignored"
    const { loaded } = state
    const shown = loaded?.date === date ? loaded.entries : []
    if (!shown.some((e) => e.id === id)) return "ignored"

    saving.current.add(id)
    latestRequest.current++ // drop any fetch that is on its way
    dispatch({ type: "deleteStarted", date, id })

    try {
      await deleteLogEntry(id)
      return "deleted"
    } catch (e) {
      // Already gone (another device, or an earlier delete): nothing to put back.
      if (e instanceof EntryNotFoundError) return "deleted"
      dispatch({
        type: "deleteFailed",
        date,
        entry,
        error: toError(e),
      })
      return "failed"
    } finally {
      saving.current.delete(id)
      dispatch({ type: "deleteEnded", id })
      if (saving.current.size === 0) fetchDayRef.current()
    }
  }

  const { loaded } = state
  const hasLoadedThisDay = loaded?.date === date

  return {
    entries: loaded && hasLoadedThisDay ? loaded.entries : [],
    // Waiting for the session counts as loading: there is no user to fetch for yet.
    isLoading:
      isSessionLoading ||
      (userId !== undefined && !hasLoadedThisDay && state.error === null),
    error: state.error,
    refetch: fetchDay,
    toggleEntry,
    pendingIds: state.pendingIds,
    toggleError: state.toggleError,
    deleteEntry,
    deleteError: state.deleteError,
  }
}
