import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import type { RecentEntry } from "@lib/food/recent-foods"
import { supabase } from "@lib/supabase/client"
import { getRecentFoods } from "./recentFoods"
import type { Food } from "./types"

// The real client reads env vars at import time and talks to the network.
jest.mock("@lib/supabase/client", () => ({
  supabase: { from: jest.fn() },
}))

type Result = { data: unknown; error: unknown }

const limit = jest.fn<(n: number) => Promise<Result>>()
const order = jest.fn((..._args: unknown[]) => ({ limit }))
const eq = jest.fn((..._args: unknown[]) => ({ order }))
const select = jest.fn((..._args: unknown[]) => ({ eq }))
const from = jest.mocked(supabase.from)

const entry = (id: string): RecentEntry => ({
  food: { id, name: `Food ${id}` } as Food,
})

beforeEach(() => {
  jest.clearAllMocks()
  from.mockReturnValue({ select } as never)
})

describe("getRecentFoods", () => {
  it("reads one user's newest entries", async () => {
    limit.mockResolvedValue({ data: [], error: null })

    await getRecentFoods("user-1")

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(eq).toHaveBeenCalledWith("user_id", "user-1")
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false })
    expect(limit).toHaveBeenCalledWith(50)
  })

  it("returns each food once", async () => {
    limit.mockResolvedValue({
      data: [entry("a"), entry("b"), entry("a")],
      error: null,
    })

    const foods = await getRecentFoods("user-1")

    expect(foods.map((f) => f.id)).toEqual(["a", "b"])
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    limit.mockResolvedValue({ data: null, error: failure })

    await expect(getRecentFoods("user-1")).rejects.toBe(failure)
  })
})
