import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals"
import { notifyEntryChanged } from "@lib/diary/entry-changes/entry-changes"
import { updateLogEntry } from "@lib/supabase/api"
import { EntryNotFoundError } from "@lib/supabase/errors"
import { act, renderHook } from "@testing-library/react-native"
import { ERROR_VISIBLE_MS, useUpdateEntry } from "./use-update-entry"

// The real api module pulls in the Supabase client and reads env vars at import time.
jest.mock("@lib/supabase/api", () => ({ updateLogEntry: jest.fn() }))
jest.mock("@lib/diary/entry-changes/entry-changes", () => ({
  notifyEntryChanged: jest.fn(),
}))

const mockUpdate = jest.mocked(updateLogEntry)

/** A promise the test resolves or rejects itself, to hold a request open. */
function deferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

beforeEach(() => {
  jest.resetAllMocks()
})

const stored = { amount: 100, meal_slot: "lunch" } as const
const changed = { amount: 80, meal_slot: "lunch" } as const

const setup = (
  draft: { amount: number; meal_slot: "lunch" | "dinner" } = changed,
) => renderHook(() => useUpdateEntry("entry-1", stored, draft))

describe("useUpdateEntry", () => {
  it("can save only when something changed", async () => {
    expect((await setup(stored)).result.current.canSave).toBe(false)
    expect((await setup(changed)).result.current.canSave).toBe(true)
  })

  it("does not save, and resolves false, when nothing changed", async () => {
    const { result } = await setup(stored)

    let saved: boolean | undefined
    await act(async () => {
      saved = await result.current.save()
    })

    expect(saved).toBe(false)
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it("sends only the changed fields for the entry and resolves true", async () => {
    const { result } = await setup({ amount: 80, meal_slot: "dinner" })

    let saved: boolean | undefined
    await act(async () => {
      saved = await result.current.save()
    })

    expect(saved).toBe(true)
    expect(notifyEntryChanged).toHaveBeenCalledTimes(1)
    expect(mockUpdate).toHaveBeenCalledWith("entry-1", {
      amount: 80,
      meal_slot: "dinner",
    })
    expect(result.current.isSaving).toBe(false)
    expect(result.current.saveError).toBeNull()
  })

  it("leaves unchanged fields out of the request", async () => {
    const { result } = await setup()

    await act(async () => {
      await result.current.save()
    })

    expect(mockUpdate).toHaveBeenCalledWith("entry-1", { amount: 80 })
  })

  it("is saving while the request runs, then stops", async () => {
    const request = deferred()
    mockUpdate.mockReturnValue(request.promise)
    const { result } = await setup()

    let pending!: Promise<boolean>
    await act(async () => {
      pending = result.current.save()
    })
    expect(result.current.isSaving).toBe(true)

    await act(async () => {
      request.resolve()
      await pending
    })
    expect(result.current.isSaving).toBe(false)
  })

  it("resolves false and reports `failed` when the request fails", async () => {
    mockUpdate.mockRejectedValue(new Error("offline"))
    const { result } = await setup()

    let saved: boolean | undefined
    await act(async () => {
      saved = await result.current.save()
    })

    expect(saved).toBe(false)
    expect(notifyEntryChanged).not.toHaveBeenCalled()
    expect(result.current.saveError).toBe("failed")
    expect(result.current.isSaving).toBe(false)
  })

  it("reports `notFound` when the entry is gone", async () => {
    mockUpdate.mockRejectedValue(new EntryNotFoundError("entry-1", "updated"))
    const { result } = await setup()

    await act(async () => {
      await result.current.save()
    })

    expect(result.current.saveError).toBe("notFound")
  })

  it("clears the error when the next save starts", async () => {
    mockUpdate.mockRejectedValueOnce(new Error("offline"))
    const { result } = await setup()
    await act(async () => {
      await result.current.save()
    })
    expect(result.current.saveError).toBe("failed")

    await act(async () => {
      await result.current.save()
    })

    expect(result.current.saveError).toBeNull()
  })

  describe("how long an error stays", () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })
    afterEach(() => {
      jest.useRealTimers()
    })

    const failToSave = async (error: Error) => {
      mockUpdate.mockRejectedValue(error)
      const { result } = await setup()
      await act(async () => {
        await result.current.save()
      })
      return result
    }

    it("clears `failed` after a while", async () => {
      const result = await failToSave(new Error("offline"))

      await act(async () => {
        jest.advanceTimersByTime(ERROR_VISIBLE_MS - 1)
      })
      expect(result.current.saveError).toBe("failed")

      await act(async () => {
        jest.advanceTimersByTime(1)
      })
      expect(result.current.saveError).toBeNull()
    })

    it("keeps `notFound`", async () => {
      const result = await failToSave(
        new EntryNotFoundError("entry-1", "updated"),
      )

      await act(async () => {
        jest.advanceTimersByTime(ERROR_VISIBLE_MS * 2)
      })

      expect(result.current.saveError).toBe("notFound")
    })
  })

  it("ignores a second save while one is running", async () => {
    const request = deferred()
    mockUpdate.mockReturnValue(request.promise)
    const { result } = await setup()

    let first!: Promise<boolean>
    let second: boolean | undefined
    await act(async () => {
      first = result.current.save()
      second = await result.current.save()
    })

    expect(second).toBe(false)
    expect(mockUpdate).toHaveBeenCalledTimes(1)

    await act(async () => {
      request.resolve()
      await first
    })
  })
})
