import { describe, expect, it } from "@jest/globals"
import type { DayEntry } from "@lib/supabase/api/types"
import {
  initialLogEntriesState,
  logEntriesReducer,
  type LogEntriesState,
} from "./log-entries-state"

const DAY = "2026-12-17"
const entry = (id: string, status: "eaten" | "planned" = "eaten") =>
  ({ id, status }) as DayEntry

const loadedWith = (...entries: DayEntry[]): LogEntriesState => ({
  ...initialLogEntriesState,
  loaded: { date: DAY, entries },
})

const statuses = (state: LogEntriesState) =>
  state.loaded?.entries.map((e) => e.status)

describe("logEntriesReducer: fetching", () => {
  it("stores fetched entries with their day", () => {
    const state = logEntriesReducer(initialLogEntriesState, {
      type: "fetchSucceeded",
      date: DAY,
      entries: [entry("a")],
    })
    expect(state.loaded).toEqual({ date: DAY, entries: [entry("a")] })
  })

  it("ignores fetched entries while a status change is saving", () => {
    const saving = logEntriesReducer(loadedWith(entry("a", "planned")), {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })

    const state = logEntriesReducer(saving, {
      type: "fetchSucceeded",
      date: DAY,
      entries: [entry("a", "planned")], // older than the tap
    })

    expect(statuses(state)).toEqual(["eaten"])
  })

  it("accepts fetched entries again once the change has ended", () => {
    let state = logEntriesReducer(loadedWith(entry("a", "planned")), {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })
    state = logEntriesReducer(state, { type: "toggleEnded", id: "a" })

    state = logEntriesReducer(state, {
      type: "fetchSucceeded",
      date: DAY,
      entries: [entry("a", "eaten"), entry("b")],
    })

    expect(state.loaded?.entries).toHaveLength(2)
  })

  it("clears the error when a fetch starts, and sets it when one fails", () => {
    const failure = new Error("offline")
    const failed = logEntriesReducer(loadedWith(entry("a")), {
      type: "fetchFailed",
      error: failure,
    })
    expect(failed.error).toBe(failure)
    expect(failed.loaded?.entries).toHaveLength(1) // entries stay on screen

    expect(logEntriesReducer(failed, { type: "fetchStarted" }).error).toBeNull()
  })
})

describe("logEntriesReducer: status changes", () => {
  it("shows the new status at once and marks the entry as saving", () => {
    const state = logEntriesReducer(
      loadedWith(entry("a", "planned"), entry("b", "eaten")),
      { type: "toggleStarted", date: DAY, id: "a", status: "eaten" },
    )
    expect(statuses(state)).toEqual(["eaten", "eaten"])
    expect(state.pendingIds.has("a")).toBe(true)
  })

  it("clears the previous status-change error when a new change starts", () => {
    const failed = logEntriesReducer(loadedWith(entry("a", "planned")), {
      type: "toggleFailed",
      date: DAY,
      id: "a",
      previous: "planned",
      error: new Error("denied"),
    })
    const state = logEntriesReducer(failed, {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })
    expect(state.toggleError).toBeNull()
  })

  it("puts the old status back on that entry only and sets the error", () => {
    const failure = new Error("denied")
    let state = loadedWith(entry("a", "planned"), entry("b", "planned"))
    state = logEntriesReducer(state, {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })
    state = logEntriesReducer(state, {
      type: "toggleStarted",
      date: DAY,
      id: "b",
      status: "eaten",
    })

    state = logEntriesReducer(state, {
      type: "toggleFailed",
      date: DAY,
      id: "a",
      previous: "planned",
      error: failure,
    })

    expect(statuses(state)).toEqual(["planned", "eaten"])
    expect(state.toggleError).toBe(failure)
  })

  it("stops marking the entry as saving when the change ends", () => {
    let state = logEntriesReducer(loadedWith(entry("a", "planned")), {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })
    state = logEntriesReducer(state, { type: "toggleEnded", id: "a" })
    expect(state.pendingIds.size).toBe(0)
  })

  it("does not change entries of another day", () => {
    const state = logEntriesReducer(loadedWith(entry("a", "planned")), {
      type: "toggleStarted",
      date: "2026-12-01",
      id: "a",
      status: "eaten",
    })
    expect(statuses(state)).toEqual(["planned"])
  })

  it("does not change the state it was given", () => {
    const before = loadedWith(entry("a", "planned"))
    logEntriesReducer(before, {
      type: "toggleStarted",
      date: DAY,
      id: "a",
      status: "eaten",
    })
    expect(statuses(before)).toEqual(["planned"])
    expect(before.pendingIds.size).toBe(0)
  })
})

describe("logEntriesReducer: deleting", () => {
  const entryIds = (state: LogEntriesState) =>
    state.loaded?.entries.map((e) => e.id)

  const deleting = (id: string, ...entries: DayEntry[]) =>
    logEntriesReducer(loadedWith(...entries), {
      type: "deleteStarted",
      date: DAY,
      id,
    })

  it("removes the entry at once and marks it as saving", () => {
    const state = deleting("b", entry("a"), entry("b"), entry("c"))

    expect(entryIds(state)).toEqual(["a", "c"])
    expect(state.pendingIds.has("b")).toBe(true)
  })

  it("clears the previous delete error when a delete starts", () => {
    let state = deleting("a", entry("a"), entry("b"))
    state = logEntriesReducer(state, {
      type: "deleteFailed",
      date: DAY,
      entry: entry("a"),
      error: new Error("denied"),
    })

    state = logEntriesReducer(state, {
      type: "deleteStarted",
      date: DAY,
      id: "b",
    })

    expect(state.deleteError).toBeNull()
  })

  it("puts the entry back at its old place and sets the error", () => {
    const failure = new Error("denied")
    let state = deleting("b", entry("a"), entry("b"), entry("c"))

    state = logEntriesReducer(state, {
      type: "deleteFailed",
      date: DAY,
      entry: entry("b"),
      error: failure,
    })

    expect(entryIds(state)).toEqual(["a", "b", "c"])
    expect(state.deleteError).toBe(failure)
  })

  it("does not put an entry back twice", () => {
    const state = logEntriesReducer(loadedWith(entry("a"), entry("b")), {
      type: "deleteFailed",
      date: DAY,
      entry: entry("b"),
      error: new Error("denied"),
    })

    expect(entryIds(state)).toEqual(["a", "b"])
  })

  it("ignores fetched entries while a delete is saving", () => {
    const state = logEntriesReducer(deleting("a", entry("a"), entry("b")), {
      type: "fetchSucceeded",
      date: DAY,
      entries: [entry("a"), entry("b")], // older than the delete
    })

    expect(entryIds(state)).toEqual(["b"])
  })

  it("accepts fetched entries again once the delete has ended", () => {
    let state = deleting("a", entry("a"), entry("b"))
    state = logEntriesReducer(state, { type: "deleteEnded", id: "a" })

    state = logEntriesReducer(state, {
      type: "fetchSucceeded",
      date: DAY,
      entries: [entry("b")],
    })

    expect(state.pendingIds.size).toBe(0)
    expect(entryIds(state)).toEqual(["b"])
  })

  it("leaves another day's list alone", () => {
    const state = logEntriesReducer(loadedWith(entry("a")), {
      type: "deleteStarted",
      date: "2026-12-18",
      id: "a",
    })

    expect(entryIds(state)).toEqual(["a"])
  })

  it("restores the order when overlapping deletes both fail", () => {
    let state = loadedWith(entry("a"), entry("b"), entry("c"))
    state = logEntriesReducer(state, {
      type: "deleteStarted",
      date: DAY,
      id: "b",
    })
    state = logEntriesReducer(state, {
      type: "deleteStarted",
      date: DAY,
      id: "a",
    })

    state = logEntriesReducer(state, {
      type: "deleteFailed",
      date: DAY,
      entry: entry("b"),
      error: new Error("offline"),
    })
    state = logEntriesReducer(state, {
      type: "deleteFailed",
      date: DAY,
      entry: entry("a"),
      error: new Error("offline"),
    })

    expect(entryIds(state)).toEqual(["a", "b", "c"])
  })

  it("accepts fetched entries of another day while a delete is saving", () => {
    const state = logEntriesReducer(
      deleting("a", entry("a"), entry("b")), // saving on DAY
      { type: "fetchSucceeded", date: "2026-12-18", entries: [entry("z")] },
    )

    expect(state.loaded).toEqual({ date: "2026-12-18", entries: [entry("z")] })
  })

  it("restores the order when a later delete fails after an earlier one", () => {
    let state = loadedWith(entry("a"), entry("b"), entry("c"))
    for (const id of ["a", "b"]) {
      state = logEntriesReducer(state, { type: "deleteStarted", date: DAY, id })
    }

    for (const id of ["a", "b"]) {
      state = logEntriesReducer(state, {
        type: "deleteFailed",
        date: DAY,
        entry: entry(id),
        error: new Error("offline"),
      })
    }

    expect(entryIds(state)).toEqual(["a", "b", "c"])
  })

  it("forgets the order once nothing is saving", () => {
    let state = deleting("a", entry("a"), entry("b"))
    state = logEntriesReducer(state, { type: "deleteEnded", id: "a" })

    expect(state.orderIds).toEqual({})
  })

  it("keeps a separate order per day", () => {
    const other = "2026-12-18"
    let state = loadedWith(entry("x"), entry("y"))
    state = logEntriesReducer(state, {
      type: "deleteStarted",
      date: DAY,
      id: "x",
    })
    // Switch to another day while that delete is still saving.
    state = logEntriesReducer(state, {
      type: "fetchSucceeded",
      date: other,
      entries: [entry("a"), entry("b"), entry("c")],
    })
    state = logEntriesReducer(state, {
      type: "deleteStarted",
      date: other,
      id: "b",
    })

    state = logEntriesReducer(state, {
      type: "deleteFailed",
      date: other,
      entry: entry("b"),
      error: new Error("offline"),
    })

    expect(entryIds(state)).toEqual(["a", "b", "c"])
  })
})
