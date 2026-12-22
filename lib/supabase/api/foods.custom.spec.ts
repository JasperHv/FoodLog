import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { supabase } from "@lib/supabase/client"
import { FoodNotUpdatedError } from "@lib/supabase/errors"
import {
  createCustomFood,
  getCustomFoods,
  getFoodById,
  updateCustomFood,
} from "./foods"

// The real client reads env vars at import time and talks to the network.
jest.mock("@lib/supabase/client", () => ({
  supabase: { from: jest.fn() },
}))

type Result = { data: unknown; error: unknown }

// Every query builder step returns the same chain; the last awaited call decides the result.
const maybeSingle = jest.fn<() => Promise<Result>>()
const single = jest.fn<() => Promise<Result>>()
const limit = jest.fn<(rows: number) => Promise<Result>>()
const selectAfterUpdate = jest.fn<() => Promise<Result>>()
const order = jest.fn((..._args: unknown[]) => ({ limit }))
const eq = jest.fn((..._args: unknown[]) => ({
  maybeSingle,
  order,
  select: selectAfterUpdate,
}))
const select = jest.fn((..._args: unknown[]) => ({ eq, single }))
const insert = jest.fn((..._args: unknown[]) => ({ select }))
const update = jest.fn((..._args: unknown[]) => ({ eq }))
const from = jest.mocked(supabase.from)

const food = { id: "food-1", name: "Pasteli", source: "custom" }
const failure = { code: "42501", message: "denied" }
const row = {
  name: "Pasteli",
  brand: null,
  unit: "g",
  serving_amount: 30,
  serving_label: "1 bar",
} as const

beforeEach(() => {
  jest.clearAllMocks()
  from.mockReturnValue({ select, insert, update } as never)
})

describe("getFoodById", () => {
  it("looks the food up by id", async () => {
    maybeSingle.mockResolvedValue({ data: food, error: null })

    await expect(getFoodById("food-1")).resolves.toEqual(food)
    expect(from).toHaveBeenCalledWith("foods")
    expect(eq).toHaveBeenCalledWith("id", "food-1")
  })

  it("returns null when there is no such food", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(getFoodById("nope")).resolves.toBeNull()
  })

  it("throws the Supabase error when the query fails", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: failure })

    await expect(getFoodById("food-1")).rejects.toBe(failure)
  })
})

describe("getCustomFoods", () => {
  it("reads the custom foods A to Z, capped at 500", async () => {
    limit.mockResolvedValue({ data: [food], error: null })

    await expect(getCustomFoods()).resolves.toEqual([food])
    expect(eq).toHaveBeenCalledWith("source", "custom")
    expect(order).toHaveBeenCalledWith("name", { ascending: true })
    expect(limit).toHaveBeenCalledWith(500)
  })

  it("throws the Supabase error when the query fails", async () => {
    limit.mockResolvedValue({ data: null, error: failure })

    await expect(getCustomFoods()).rejects.toBe(failure)
  })
})

describe("createCustomFood", () => {
  it("inserts a custom food without a barcode, created by the user", async () => {
    single.mockResolvedValue({ data: food, error: null })

    await expect(createCustomFood(row, "user-1")).resolves.toEqual(food)
    expect(insert).toHaveBeenCalledWith({
      ...row,
      source: "custom",
      barcode: null,
      created_by: "user-1",
    })
  })

  it("throws the Supabase error when the insert fails", async () => {
    single.mockResolvedValue({ data: null, error: failure })

    await expect(createCustomFood(row, "user-1")).rejects.toBe(failure)
  })
})

describe("updateCustomFood", () => {
  it("updates by id without sending the unit", async () => {
    selectAfterUpdate.mockResolvedValue({ data: [food], error: null })

    await expect(updateCustomFood("food-1", row)).resolves.toEqual(food)
    const patch = update.mock.calls[0][0] as Record<string, unknown>
    expect(patch).toMatchObject({ name: "Pasteli", serving_amount: 30 })
    expect(patch).not.toHaveProperty("unit")
    expect(patch).not.toHaveProperty("source")
    expect(patch).not.toHaveProperty("created_by")
    expect(eq).toHaveBeenCalledWith("id", "food-1")
  })

  it("throws FoodNotUpdatedError when no row was updated (not allowed or gone)", async () => {
    selectAfterUpdate.mockResolvedValue({ data: [], error: null })

    await expect(updateCustomFood("food-1", row)).rejects.toBeInstanceOf(
      FoodNotUpdatedError,
    )
  })

  it("throws the Supabase error when the update fails", async () => {
    selectAfterUpdate.mockResolvedValue({ data: null, error: failure })

    await expect(updateCustomFood("food-1", row)).rejects.toBe(failure)
  })
})
