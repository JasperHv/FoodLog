import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { getRecentEntries } from "@lib/supabase/api"
import type { Food, RecentEntry } from "@lib/supabase/api"
import { getRecentFoods } from "./recent-foods"

// The real module pulls in the Supabase client and reads env vars at import time.
jest.mock("@lib/supabase/api", () => ({ getRecentEntries: jest.fn() }))

const mockGetEntries = jest.mocked(getRecentEntries)

const entry = (id: string): RecentEntry => ({
  food: { id, name: `Food ${id}` } as Food,
})

beforeEach(() => {
  jest.resetAllMocks()
})

describe("getRecentFoods", () => {
  it("reads the entries of the given user", async () => {
    mockGetEntries.mockResolvedValue([])

    await getRecentFoods("user-1")

    expect(mockGetEntries).toHaveBeenCalledWith("user-1")
  })

  it("returns each food once", async () => {
    mockGetEntries.mockResolvedValue([entry("a"), entry("b"), entry("a")])

    const foods = await getRecentFoods("user-1")

    expect(foods.map((f) => f.id)).toEqual(["a", "b"])
  })

  it("keeps 10 foods at most", async () => {
    const ids = Array.from({ length: 15 }, (_, i) => `f${i}`)
    mockGetEntries.mockResolvedValue(ids.map(entry))

    const foods = await getRecentFoods("user-1")

    expect(foods.map((f) => f.id)).toEqual(ids.slice(0, 10))
  })

  it("passes on the error from the api", async () => {
    const failure = { code: "42501", message: "denied" }
    mockGetEntries.mockRejectedValue(failure)

    await expect(getRecentFoods("user-1")).rejects.toBe(failure)
  })
})
