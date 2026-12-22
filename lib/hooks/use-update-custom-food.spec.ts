import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { updateCustomFood } from "@lib/supabase/api"
import { act, renderHook } from "@testing-library/react-native"
import { useUpdateCustomFood } from "./use-update-custom-food"

// The real module pulls in the Supabase client and reads env vars at import time.
jest.mock("@lib/supabase/api", () => ({ updateCustomFood: jest.fn() }))

const mockUpdate = jest.mocked(updateCustomFood)
const row = { name: "Pasteli", unit: "g" } as never
const updated = { id: "food-1", name: "Pasteli" } as never

beforeEach(() => {
  jest.resetAllMocks()
})

describe("useUpdateCustomFood", () => {
  it("updates the food and returns it", async () => {
    mockUpdate.mockResolvedValue(updated)
    const { result } = await renderHook(() => useUpdateCustomFood())

    let food: unknown
    await act(async () => {
      food = await result.current.updateFood("food-1", row)
    })

    expect(food).toBe(updated)
    expect(mockUpdate).toHaveBeenCalledWith("food-1", row)
    expect(result.current.updateError).toBeNull()
  })

  it("returns null and keeps the error when it fails", async () => {
    mockUpdate.mockRejectedValue(new Error("not allowed"))
    const { result } = await renderHook(() => useUpdateCustomFood())

    let food: unknown
    await act(async () => {
      food = await result.current.updateFood("food-1", row)
    })

    expect(food).toBeNull()
    expect(result.current.updateError?.message).toBe("not allowed")
    expect(result.current.isSaving).toBe(false)
  })

  it("does not run twice on a double tap", async () => {
    mockUpdate.mockReturnValue(new Promise(() => {}))
    const { result } = await renderHook(() => useUpdateCustomFood())

    let second: unknown = "unset"
    await act(async () => {
      void result.current.updateFood("food-1", row)
      second = await result.current.updateFood("food-1", row)
    })

    expect(second).toBeNull()
    expect(mockUpdate).toHaveBeenCalledTimes(1)
  })
})
