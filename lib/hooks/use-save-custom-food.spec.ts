import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { createCustomFood } from "@lib/supabase/api"
import { act, renderHook } from "@testing-library/react-native"
import { useSaveCustomFood } from "./use-save-custom-food"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/supabase/api", () => ({ createCustomFood: jest.fn() }))

const mockUseSession = jest.mocked(useSession)
const mockCreate = jest.mocked(createCustomFood)

const row = { name: "Pasteli", unit: "g" } as never
const created = { id: "food-1", name: "Pasteli" } as never

/** A promise the test resolves itself, to hold a request open. */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

beforeEach(() => {
  jest.resetAllMocks()
  mockUseSession.mockReturnValue({
    session: { user: { id: "user-1" } },
    isLoading: false,
  } as never)
})

describe("useSaveCustomFood", () => {
  it("creates the food for the signed-in user and returns it", async () => {
    mockCreate.mockResolvedValue(created)
    const { result } = await renderHook(() => useSaveCustomFood())

    let food: unknown
    await act(async () => {
      food = await result.current.saveCustomFood(row)
    })

    expect(food).toBe(created)
    expect(mockCreate).toHaveBeenCalledWith(row, "user-1")
    expect(result.current.isSaving).toBe(false)
    expect(result.current.saveError).toBeNull()
  })

  it("returns null and keeps the error when saving fails", async () => {
    mockCreate.mockRejectedValue({ code: "42501", message: "denied" })
    const { result } = await renderHook(() => useSaveCustomFood())

    let food: unknown
    await act(async () => {
      food = await result.current.saveCustomFood(row)
    })

    expect(food).toBeNull()
    expect(result.current.saveError).toBeInstanceOf(Error)
    expect(result.current.isSaving).toBe(false)
  })

  it("clears the previous error when it tries again", async () => {
    mockCreate
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(created)
    const { result } = await renderHook(() => useSaveCustomFood())
    await act(async () => {
      await result.current.saveCustomFood(row)
    })
    expect(result.current.saveError).not.toBeNull()

    await act(async () => {
      await result.current.saveCustomFood(row)
    })

    expect(result.current.saveError).toBeNull()
  })

  it("does not create the food twice on a double tap", async () => {
    const request = deferred<never>()
    mockCreate.mockReturnValue(request.promise)
    const { result } = await renderHook(() => useSaveCustomFood())

    let second: unknown = "unset"
    await act(async () => {
      void result.current.saveCustomFood(row)
      second = await result.current.saveCustomFood(row)
    })

    expect(second).toBeNull()
    expect(mockCreate).toHaveBeenCalledTimes(1)
    await act(async () => {
      request.resolve(created)
    })
  })

  it("does not call the database when signed out", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)
    const { result } = await renderHook(() => useSaveCustomFood())

    let food: unknown
    await act(async () => {
      food = await result.current.saveCustomFood(row)
    })

    expect(food).toBeNull()
    expect(mockCreate).not.toHaveBeenCalled()
    expect(result.current.saveError).not.toBeNull()
  })
})
