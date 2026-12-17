import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { supabase } from "@lib/supabase/client"
import { getRecentEntries } from "./recentFoods"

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

beforeEach(() => {
  jest.clearAllMocks()
  from.mockReturnValue({ select } as never)
})

describe("getRecentEntries", () => {
  it("reads one user's newest entries with their food", async () => {
    limit.mockResolvedValue({ data: [], error: null })

    await getRecentEntries("user-1")

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(select).toHaveBeenCalledWith("food:foods(*)")
    expect(eq).toHaveBeenCalledWith("user_id", "user-1")
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false })
    expect(limit).toHaveBeenCalledWith(50)
  })

  it("returns the entries as they come, duplicates included", async () => {
    const entries = [
      { food: { id: "a" } },
      { food: { id: "b" } },
      { food: { id: "a" } },
    ]
    limit.mockResolvedValue({ data: entries, error: null })

    expect(await getRecentEntries("user-1")).toBe(entries)
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    limit.mockResolvedValue({ data: null, error: failure })

    await expect(getRecentEntries("user-1")).rejects.toBe(failure)
  })
})
