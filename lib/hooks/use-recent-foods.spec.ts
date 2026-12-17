import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { getRecentFoods } from "@lib/food/recent-foods/recent-foods"
import type { Food } from "@lib/supabase/api"
import { act, renderHook, waitFor } from "@testing-library/react-native"
import { useRecentFoods } from "./use-recent-foods"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/food/recent-foods/recent-foods", () => ({
  getRecentFoods: jest.fn(),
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
const mockGetRecent = jest.mocked(getRecentFoods)

const food = (id: string) => ({ id, name: `Food ${id}` }) as Food

const signedIn = (userId = "user-1") =>
  mockUseSession.mockReturnValue({
    session: { user: { id: userId } },
    isLoading: false,
  } as never)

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

beforeEach(() => {
  jest.resetAllMocks()
  mockFocus.count = 0
  signedIn()
})

describe("useRecentFoods", () => {
  it("loads the signed-in user's recent foods", async () => {
    mockGetRecent.mockResolvedValue([food("a"), food("b")])

    const { result } = await renderHook(() => useRecentFoods())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(mockGetRecent).toHaveBeenCalledWith("user-1")
    expect(result.current.foods.map((f) => f.id)).toEqual(["a", "b"])
    expect(result.current.error).toBeNull()
  })

  it("is loading until the first load ends", async () => {
    const request = deferred<Food[]>()
    mockGetRecent.mockReturnValue(request.promise)

    const { result } = await renderHook(() => useRecentFoods())
    expect(result.current.isLoading).toBe(true)
    expect(result.current.foods).toEqual([])

    request.resolve([food("a")])
    await waitFor(() => expect(result.current.isLoading).toBe(false))
  })

  it("waits for the session before it stops loading", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: true } as never)

    const { result } = await renderHook(() => useRecentFoods())

    expect(result.current.isLoading).toBe(true)
    expect(mockGetRecent).not.toHaveBeenCalled()
  })

  it("does nothing without a user", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)

    const { result } = await renderHook(() => useRecentFoods())

    expect(mockGetRecent).not.toHaveBeenCalled()
    expect(result.current.foods).toEqual([])
    expect(result.current.isLoading).toBe(false)
  })

  it("clears the foods when the user signs out", async () => {
    mockGetRecent.mockResolvedValue([food("a")])
    const { result, rerender } = await renderHook(() => useRecentFoods())
    await waitFor(() => expect(result.current.foods).toHaveLength(1))

    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)
    await rerender(undefined)

    expect(result.current.foods).toEqual([])
  })

  it("reports an error and stops loading", async () => {
    const failure = new Error("denied")
    mockGetRecent.mockRejectedValue(failure)

    const { result } = await renderHook(() => useRecentFoods())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.error).toBe(failure)
    expect(result.current.foods).toEqual([])
  })

  it("keeps the foods on screen while it refetches", async () => {
    mockGetRecent.mockResolvedValueOnce([food("a")])
    const { result, rerender } = await renderHook(() => useRecentFoods())
    await waitFor(() => expect(result.current.foods).toHaveLength(1))

    const refetch = deferred<Food[]>()
    mockGetRecent.mockReturnValueOnce(refetch.promise)
    mockFocus.count++
    await rerender(undefined)

    expect(mockGetRecent).toHaveBeenCalledTimes(2)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.foods.map((f) => f.id)).toEqual(["a"])

    refetch.resolve([food("b"), food("a")])
    await waitFor(() =>
      expect(result.current.foods.map((f) => f.id)).toEqual(["b", "a"]),
    )
  })

  it("keeps the foods and sets the error when a refetch fails", async () => {
    mockGetRecent.mockResolvedValueOnce([food("a")])
    const { result, rerender } = await renderHook(() => useRecentFoods())
    await waitFor(() => expect(result.current.foods).toHaveLength(1))

    const failure = new Error("offline")
    mockGetRecent.mockRejectedValueOnce(failure)
    mockFocus.count++
    await rerender(undefined)

    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.foods.map((f) => f.id)).toEqual(["a"])
  })

  it("ignores an older response that arrives after a newer one", async () => {
    const first = deferred<Food[]>()
    const second = deferred<Food[]>()
    mockGetRecent
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    const { result, rerender } = await renderHook(() => useRecentFoods())
    mockFocus.count++
    await rerender(undefined)

    second.resolve([food("new")])
    await waitFor(() =>
      expect(result.current.foods.map((f) => f.id)).toEqual(["new"]),
    )
    first.resolve([food("old")])
    // Let the stale response settle; it must not replace the newer foods.
    await act(async () => {
      await new Promise((done) => setTimeout(done, 0))
    })

    expect(result.current.foods.map((f) => f.id)).toEqual(["new"])
  })
})
