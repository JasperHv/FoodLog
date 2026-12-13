import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { supabase } from "@lib/supabase/client"
import { getFoodByCode, saveFood } from "./foods"

// The real client reads env vars at import time and talks to the network.
jest.mock("@lib/supabase/client", () => ({
  supabase: { from: jest.fn() },
}))

type Result = { data: unknown; error: unknown }

const maybeSingle = jest.fn<() => Promise<Result>>()
const eq = jest.fn((..._args: unknown[]) => ({ maybeSingle }))
const select = jest.fn((..._args: unknown[]) => ({ eq, maybeSingle }))
const upsert = jest.fn((..._args: unknown[]) => ({ select }))
const from = jest.mocked(supabase.from)

const food = { id: "food-1", barcode: "123", name: "Pasta" }
const input = { barcode: "123", name: "Pasta", source: "off" } as const
const failure = { code: "42501", message: "denied" }

beforeEach(() => {
  jest.clearAllMocks()
  from.mockReturnValue({ select, upsert } as never)
})

describe("getFoodByCode", () => {
  it("looks the code up in foods.barcode", async () => {
    maybeSingle.mockResolvedValue({ data: food, error: null })

    await getFoodByCode("123")

    expect(from).toHaveBeenCalledWith("foods")
    expect(select).toHaveBeenCalledWith("*")
    expect(eq).toHaveBeenCalledWith("barcode", "123")
  })

  it("returns the food when we have it", async () => {
    maybeSingle.mockResolvedValue({ data: food, error: null })

    await expect(getFoodByCode("123")).resolves.toEqual(food)
  })

  it("returns null when we do not have it", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(getFoodByCode("123")).resolves.toBeNull()
  })

  it("throws the Supabase error when the query fails", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: failure })

    await expect(getFoodByCode("123")).rejects.toBe(failure)
  })
})

describe("saveFood", () => {
  it("upserts with created_by, ignoring a duplicate barcode", async () => {
    maybeSingle.mockResolvedValue({ data: food, error: null })

    await saveFood(input, "user-1")

    expect(from).toHaveBeenCalledWith("foods")
    expect(upsert).toHaveBeenCalledWith(
      { ...input, created_by: "user-1" },
      { onConflict: "barcode", ignoreDuplicates: true },
    )
    expect(select).toHaveBeenCalled()
  })

  it("returns the new row without a second lookup", async () => {
    maybeSingle.mockResolvedValue({ data: food, error: null })

    await expect(saveFood(input, "user-1")).resolves.toEqual(food)
    expect(from).toHaveBeenCalledTimes(1)
    expect(eq).not.toHaveBeenCalled()
  })

  it("looks the food up by its code when it was already there", async () => {
    maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: food, error: null })

    await expect(saveFood(input, "user-1")).resolves.toEqual(food)
    expect(eq).toHaveBeenCalledWith("barcode", "123")
  })

  it("throws when the food is still not found after saving", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(saveFood(input, "user-1")).rejects.toThrow("123")
  })

  it("throws the Supabase error when the upsert fails", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: failure })

    await expect(saveFood(input, "user-1")).rejects.toBe(failure)
    expect(eq).not.toHaveBeenCalled()
  })

  it("throws the Supabase error when the lookup fails", async () => {
    maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: failure })

    await expect(saveFood(input, "user-1")).rejects.toBe(failure)
  })

  it.each([undefined, null, ""])(
    "rejects a food without a barcode (%p) before any request",
    async (barcode) => {
      await expect(
        saveFood({ name: "Pasta", source: "custom", barcode }, "user-1"),
      ).rejects.toThrow("barcode")
      expect(from).not.toHaveBeenCalled()
    },
  )
})
