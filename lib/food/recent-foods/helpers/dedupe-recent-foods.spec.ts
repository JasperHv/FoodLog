import { describe, expect, it } from "@jest/globals"
import type { Food, RecentEntry } from "@lib/supabase/api"
import { dedupeRecentFoods } from "./dedupe-recent-foods"

const entry = (id: string): RecentEntry => ({
  food: { id, name: `Food ${id}` } as Food,
})

describe("dedupeRecentFoods", () => {
  it("shows a food once, at its newest position", () => {
    const foods = dedupeRecentFoods([entry("a"), entry("b"), entry("a")], 10)

    expect(foods.map((f) => f.id)).toEqual(["a", "b"])
  })

  it("stops at the limit", () => {
    const entries = ["a", "b", "c", "d"].map(entry)

    expect(dedupeRecentFoods(entries, 2).map((f) => f.id)).toEqual(["a", "b"])
  })

  it("counts distinct foods towards the limit, not entries", () => {
    const entries = ["a", "a", "a", "b"].map(entry)

    expect(dedupeRecentFoods(entries, 2).map((f) => f.id)).toEqual(["a", "b"])
  })

  it("returns an empty list when there are no entries", () => {
    expect(dedupeRecentFoods([], 10)).toEqual([])
  })
})
