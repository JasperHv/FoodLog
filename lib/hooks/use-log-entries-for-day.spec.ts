import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { notifyEntryChanged } from "@lib/diary/entry-changes/entry-changes"
import {
  deleteLogEntry,
  getEntriesForDay,
  updateEntryStatus,
  type DayEntry,
} from "@lib/supabase/api"
import { EntryNotFoundError } from "@lib/supabase/errors"
import { act, renderHook, waitFor } from "@testing-library/react-native"
import { useLogEntriesForDay } from "./use-log-entries-for-day"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/supabase/api", () => ({
  deleteLogEntry: jest.fn(),
  getEntriesForDay: jest.fn(),
  updateEntryStatus: jest.fn(),
}))

// useFocusEffect needs a navigator. This stand-in runs the effect on mount and
// again whenever `mockFocus.count` changes, which a test does to "refocus".
const mockFocus = { count: 0 }
jest.mock("expo-router", () => {
  const { useEffect } = require("react")
  return {
    useFocusEffect: (effect: () => void) =>
      useEffect(effect, [effect, mockFocus.count]),
  }
})

const mockUseSession = jest.mocked(useSession)
const mockGet = jest.mocked(getEntriesForDay)
const mockUpdate = jest.mocked(updateEntryStatus)
const mockDelete = jest.mocked(deleteLogEntry)

const entry = (id: string, status: "eaten" | "planned" = "eaten") =>
  ({ id, status }) as DayEntry

const ids = (entries: DayEntry[]) => entries.map((e) => e.id)

/** A promise the test resolves or rejects itself, to hold a request open. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const settle = () =>
  act(async () => {
    await new Promise((done) => setTimeout(done, 0))
  })

const DAY = "2026-12-17"

/** Renders the hook for a day; `rerender({ date })` switches day (or refocuses with the same one). */
const renderDay = (date = DAY) =>
  renderHook<ReturnType<typeof useLogEntriesForDay>, { date: string }>(
    ({ date: day }) => useLogEntriesForDay(day),
    { initialProps: { date } },
  )

beforeEach(() => {
  jest.resetAllMocks()
  mockFocus.count = 0
  mockUseSession.mockReturnValue({
    session: { user: { id: "user-1" } },
    isLoading: false,
  } as never)
})

describe("useLogEntriesForDay: loading", () => {
  it("loads the day's entries for the signed-in user", async () => {
    mockGet.mockResolvedValue([entry("a"), entry("b")])

    const { result } = await renderDay()

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(mockGet).toHaveBeenCalledWith("user-1", DAY)
    expect(ids(result.current.entries)).toEqual(["a", "b"])
  })

  it("reloads when an entry is saved on another screen", async () => {
    mockGet.mockResolvedValue([entry("a")])
    const { result } = await renderDay()
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    mockGet.mockResolvedValue([entry("a"), entry("b")])
    await act(async () => {
      notifyEntryChanged()
    })

    await waitFor(() => expect(ids(result.current.entries)).toEqual(["a", "b"]))
  })

  it("waits for the session before it stops loading", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: true } as never)

    const { result } = await renderDay()

    expect(result.current.isLoading).toBe(true)
    expect(mockGet).not.toHaveBeenCalled()
  })

  it("does nothing without a user", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)

    const { result } = await renderDay()

    expect(mockGet).not.toHaveBeenCalled()
    expect(result.current.entries).toEqual([])
    expect(result.current.isLoading).toBe(false)
  })

  it("shows no entries of the previous day while the next day loads", async () => {
    mockGet.mockResolvedValueOnce([entry("a")])
    const { result, rerender } = await renderDay()
    await waitFor(() => expect(result.current.entries).toHaveLength(1))

    const next = deferred<DayEntry[]>()
    mockGet.mockReturnValueOnce(next.promise)
    await rerender({ date: "2026-12-18" })

    expect(result.current.entries).toEqual([])
    expect(result.current.isLoading).toBe(true)

    next.resolve([entry("b")])
    await waitFor(() => expect(ids(result.current.entries)).toEqual(["b"]))
  })

  it("ignores the response of a day the user already left", async () => {
    const first = deferred<DayEntry[]>()
    const second = deferred<DayEntry[]>()
    mockGet
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    const { result, rerender } = await renderDay()
    await rerender({ date: "2026-12-18" })

    second.resolve([entry("new")])
    await waitFor(() => expect(ids(result.current.entries)).toEqual(["new"]))
    first.resolve([entry("old")])
    await settle()

    expect(ids(result.current.entries)).toEqual(["new"])
  })

  it("keeps the entries and sets the error when a refetch fails", async () => {
    mockGet.mockResolvedValueOnce([entry("a")])
    const { result, rerender } = await renderDay()
    await waitFor(() => expect(result.current.entries).toHaveLength(1))

    const failure = new Error("offline")
    mockGet.mockRejectedValueOnce(failure)
    mockFocus.count++
    await rerender({ date: DAY })

    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(ids(result.current.entries)).toEqual(["a"])
  })

  it("stops loading and reports the error when the first load fails", async () => {
    const failure = new Error("denied")
    mockGet.mockRejectedValue(failure)

    const { result } = await renderDay()

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe(failure)
  })
})

describe("useLogEntriesForDay: toggleEntry", () => {
  const load = async (entries: DayEntry[]) => {
    mockGet.mockResolvedValueOnce(entries)
    const hook = await renderDay()
    await waitFor(() =>
      expect(hook.result.current.entries).toHaveLength(entries.length),
    )
    return hook
  }
  const statuses = (entries: DayEntry[]) => entries.map((e) => e.status)

  it("shows the new status at once, saves it, then refetches", async () => {
    const { result } = await load([entry("a", "planned")])
    const save = deferred<void>()
    mockUpdate.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("a", "eaten")])

    let done!: Promise<void>
    await act(() => {
      done = result.current.toggleEntry(result.current.entries[0])
    })

    expect(result.current.entries[0].status).toBe("eaten")
    expect(result.current.pendingIds.has("a")).toBe(true)
    expect(mockUpdate).toHaveBeenCalledWith("a", "eaten")

    save.resolve()
    await act(async () => {
      await done
    })

    expect(result.current.pendingIds.size).toBe(0)
    expect(mockGet).toHaveBeenCalledTimes(2)
  })

  it("flips an eaten entry back to planned", async () => {
    const { result } = await load([entry("a", "eaten")])
    mockUpdate.mockResolvedValue(undefined)
    mockGet.mockResolvedValueOnce([entry("a", "planned")])

    await act(async () => {
      await result.current.toggleEntry(result.current.entries[0])
    })

    expect(mockUpdate).toHaveBeenCalledWith("a", "planned")
  })

  it("puts the old status back and sets toggleError when saving fails", async () => {
    const { result } = await load([entry("a", "planned"), entry("b", "eaten")])
    const failure = new Error("denied")
    mockUpdate.mockRejectedValue(failure)
    mockGet.mockResolvedValueOnce([entry("a", "planned"), entry("b", "eaten")])

    await act(async () => {
      await result.current.toggleEntry(result.current.entries[0])
    })

    expect(statuses(result.current.entries)).toEqual(["planned", "eaten"])
    expect(result.current.toggleError).toBe(failure)
  })

  it("ignores a second tap on the same entry while it is saving", async () => {
    const { result } = await load([entry("a", "planned")])
    const save = deferred<void>()
    mockUpdate.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("a", "eaten")])

    let first!: Promise<void>
    await act(() => {
      first = result.current.toggleEntry(result.current.entries[0])
      void result.current.toggleEntry(result.current.entries[0])
    })

    expect(mockUpdate).toHaveBeenCalledTimes(1)
    save.resolve()
    await act(async () => {
      await first
    })
  })

  it("lets another entry be toggled while one is saving", async () => {
    const { result } = await load([
      entry("a", "planned"),
      entry("b", "planned"),
    ])
    mockUpdate.mockReturnValue(deferred<void>().promise)

    await act(() => {
      void result.current.toggleEntry(result.current.entries[0])
      void result.current.toggleEntry(result.current.entries[1])
    })

    expect(mockUpdate).toHaveBeenCalledTimes(2)
    expect(statuses(result.current.entries)).toEqual(["eaten", "eaten"])
  })

  it("refetches once, after the last of several saves", async () => {
    const { result } = await load([
      entry("a", "planned"),
      entry("b", "planned"),
    ])
    const first = deferred<void>()
    const second = deferred<void>()
    mockUpdate
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
    mockGet.mockResolvedValue([entry("a", "eaten"), entry("b", "eaten")])

    let doneFirst!: Promise<void>
    let doneSecond!: Promise<void>
    await act(() => {
      doneFirst = result.current.toggleEntry(result.current.entries[0])
      doneSecond = result.current.toggleEntry(result.current.entries[1])
    })

    first.resolve()
    await act(async () => {
      await doneFirst
    })
    expect(mockGet).toHaveBeenCalledTimes(1) // one save is still running

    second.resolve()
    await act(async () => {
      await doneSecond
    })
    expect(mockGet).toHaveBeenCalledTimes(2)
  })

  it("drops a fetch that was already on its way when a save starts", async () => {
    const { result, rerender } = await load([entry("a", "planned")])
    const staleFetch = deferred<DayEntry[]>()
    mockGet.mockReturnValueOnce(staleFetch.promise)
    mockFocus.count++
    await rerender({ date: DAY })

    const save = deferred<void>()
    mockUpdate.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("a", "eaten")])
    let done!: Promise<void>
    await act(() => {
      done = result.current.toggleEntry(result.current.entries[0])
    })

    staleFetch.resolve([entry("a", "planned")]) // old data, from before the tap
    await settle()
    expect(result.current.entries[0].status).toBe("eaten")

    save.resolve()
    await act(async () => {
      await done
    })
  })

  it("ignores an entry without an id or status", async () => {
    const { result } = await load([entry("a")])

    await act(async () => {
      await result.current.toggleEntry({
        id: null,
        status: "eaten",
      } as DayEntry)
      await result.current.toggleEntry({ id: "x", status: null } as DayEntry)
    })

    expect(mockUpdate).not.toHaveBeenCalled()
  })
})

describe("useLogEntriesForDay: deleteEntry", () => {
  const load = async (entries: DayEntry[]) => {
    mockGet.mockResolvedValueOnce(entries)
    const hook = await renderDay()
    await waitFor(() =>
      expect(hook.result.current.entries).toHaveLength(entries.length),
    )
    return hook
  }

  it("removes the entry at once, saves it, then refetches", async () => {
    const { result } = await load([entry("a"), entry("b")])
    const save = deferred<void>()
    mockDelete.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("b")])

    let done!: Promise<unknown>
    await act(() => {
      done = result.current.deleteEntry(result.current.entries[0])
    })

    expect(ids(result.current.entries)).toEqual(["b"])
    expect(result.current.pendingIds.has("a")).toBe(true)
    expect(mockDelete).toHaveBeenCalledWith("a")

    save.resolve()
    await act(async () => {
      await done
    })

    expect(result.current.pendingIds.size).toBe(0)
    expect(mockGet).toHaveBeenCalledTimes(2)
    expect(ids(result.current.entries)).toEqual(["b"])
  })

  it("puts the entry back at its old place and sets deleteError when saving fails", async () => {
    const entries = [entry("a"), entry("b"), entry("c")]
    const { result } = await load(entries)
    const failure = new Error("offline")
    mockDelete.mockRejectedValue(failure)
    mockGet.mockResolvedValueOnce(entries)

    await act(async () => {
      await result.current.deleteEntry(result.current.entries[1])
    })

    expect(ids(result.current.entries)).toEqual(["a", "b", "c"])
    expect(result.current.deleteError).toBe(failure)
  })

  it("counts an entry that is already gone as deleted", async () => {
    const { result } = await load([entry("a"), entry("b")])
    mockDelete.mockRejectedValue(new EntryNotFoundError("a", "deleted"))
    mockGet.mockResolvedValueOnce([entry("b")])

    await act(async () => {
      await result.current.deleteEntry(result.current.entries[0])
    })

    expect(ids(result.current.entries)).toEqual(["b"])
    expect(result.current.deleteError).toBeNull()
  })

  it("keeps a refetch that was on its way from bringing the entry back", async () => {
    const { result, rerender } = await load([entry("a"), entry("b")])
    const staleFetch = deferred<DayEntry[]>()
    mockGet.mockReturnValueOnce(staleFetch.promise)
    mockFocus.count++
    await rerender({ date: DAY })
    const save = deferred<void>()
    mockDelete.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("b")])

    let done!: Promise<unknown>
    await act(() => {
      done = result.current.deleteEntry(result.current.entries[0])
    })

    staleFetch.resolve([entry("a"), entry("b")]) // old data, from before the delete
    await settle()
    expect(ids(result.current.entries)).toEqual(["b"])

    save.resolve()
    await act(async () => {
      await done
    })
  })

  it("ignores a second delete of the same entry while it is saving", async () => {
    const { result } = await load([entry("a"), entry("b")])
    const save = deferred<void>()
    mockDelete.mockReturnValue(save.promise)
    mockGet.mockResolvedValueOnce([entry("b")])
    const target = result.current.entries[0]

    let first!: Promise<unknown>
    await act(() => {
      first = result.current.deleteEntry(target)
      void result.current.deleteEntry(target)
    })

    expect(mockDelete).toHaveBeenCalledTimes(1)
    save.resolve()
    await act(async () => {
      await first
    })
  })

  it("does not toggle an entry that is being deleted", async () => {
    const { result } = await load([entry("a", "planned"), entry("b")])
    mockDelete.mockReturnValue(deferred<void>().promise)
    const target = result.current.entries[0]

    await act(() => {
      void result.current.deleteEntry(target)
      void result.current.toggleEntry(target)
    })

    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it("ignores an entry without an id or one that is not in the list", async () => {
    const { result } = await load([entry("a")])

    await act(async () => {
      await result.current.deleteEntry({ id: null } as DayEntry)
      await result.current.deleteEntry(entry("zzz"))
    })

    expect(mockDelete).not.toHaveBeenCalled()
  })

  it("returns how the delete ended", async () => {
    const all = [entry("a"), entry("b"), entry("c")]
    const { result } = await load(all)
    mockGet.mockResolvedValue(all) // every refetch brings all three back
    mockDelete
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new EntryNotFoundError("c", "deleted"))

    const outcomes: unknown[] = []
    for (const target of all) {
      await act(async () => {
        outcomes.push(await result.current.deleteEntry(target))
      })
      await waitFor(() => expect(result.current.entries).toHaveLength(3))
    }

    expect(outcomes).toEqual(["deleted", "failed", "deleted"])
  })

  it("returns ignored when nothing is sent", async () => {
    const { result } = await load([entry("a")])

    await act(async () => {
      expect(await result.current.deleteEntry(entry("zzz"))).toBe("ignored")
    })
  })
})
