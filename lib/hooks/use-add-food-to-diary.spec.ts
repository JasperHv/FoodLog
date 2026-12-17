import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { addFoodToDiary } from "@lib/food/resolve-food/resolve-food"
import { act, renderHook } from "@testing-library/react-native"
import { useAddFoodToDiary } from "./use-add-food-to-diary"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/food/resolve-food/resolve-food", () => ({ addFoodToDiary: jest.fn() }))

const mockUseSession = jest.mocked(useSession)
const mockAdd = jest.mocked(addFoodToDiary)

const input = {
  food: { id: "food-1", name: "Pasta" } as never,
  amount: 60,
  mealSlot: "lunch",
} as const

const signedIn = () =>
  mockUseSession.mockReturnValue({
    session: { user: { id: "user-1" } },
    isLoading: false,
  } as never)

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
  signedIn()
})

describe("useAddFoodToDiary", () => {
  it("adds the food for the signed-in user and resolves true", async () => {
    const { result } = await renderHook(() => useAddFoodToDiary())

    let added: boolean | undefined
    await act(async () => {
      added = await result.current.add(input)
    })

    expect(added).toBe(true)
    expect(mockAdd).toHaveBeenCalledWith({
      ...input,
      date: expect.any(Date),
      userId: "user-1",
    })
    expect(result.current.isSaving).toBe(false)
    expect(result.current.addError).toBeNull()
  })

  it("is saving while the request runs, then stops", async () => {
    const request = deferred()
    mockAdd.mockReturnValue(request.promise)
    const { result } = await renderHook(() => useAddFoodToDiary())

    let pending!: Promise<boolean>
    await act(async () => {
      pending = result.current.add(input)
    })
    expect(result.current.isSaving).toBe(true)

    await act(async () => {
      request.resolve()
      await pending
    })
    expect(result.current.isSaving).toBe(false)
  })

  it("ignores a second tap while an add is running", async () => {
    const request = deferred()
    mockAdd.mockReturnValue(request.promise)
    const { result } = await renderHook(() => useAddFoodToDiary())

    let first!: Promise<boolean>
    let second: boolean | undefined
    await act(async () => {
      first = result.current.add(input)
      second = await result.current.add(input)
    })

    expect(second).toBe(false)
    expect(mockAdd).toHaveBeenCalledTimes(1)
    // The rejected tap must not stop the spinner of the add that is still running.
    expect(result.current.isSaving).toBe(true)

    await act(async () => {
      request.resolve()
      await first
    })
    expect(result.current.isSaving).toBe(false)
  })

  it("refuses without a user, without calling the API", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)
    const { result } = await renderHook(() => useAddFoodToDiary())

    let added: boolean | undefined
    await act(async () => {
      added = await result.current.add(input)
    })

    expect(added).toBe(false)
    expect(mockAdd).not.toHaveBeenCalled()
    expect(result.current.addError).toEqual(new Error("Not signed in"))
    expect(result.current.isSaving).toBe(false)
  })

  it("keeps the error when the request fails, and a retry clears it", async () => {
    const failure = new Error("denied")
    mockAdd.mockRejectedValueOnce(failure)
    const { result } = await renderHook(() => useAddFoodToDiary())

    let first: boolean | undefined
    await act(async () => {
      first = await result.current.add(input)
    })
    expect(first).toBe(false)
    expect(result.current.addError).toBe(failure)
    expect(result.current.isSaving).toBe(false)

    let retry: boolean | undefined
    await act(async () => {
      retry = await result.current.add(input)
    })
    expect(retry).toBe(true)
    expect(result.current.addError).toBeNull()
  })

  it("wraps a thrown non-Error in an Error", async () => {
    mockAdd.mockRejectedValueOnce("boom")
    const { result } = await renderHook(() => useAddFoodToDiary())

    await act(async () => {
      await result.current.add(input)
    })

    expect(result.current.addError).toEqual(new Error("boom"))
  })
})
