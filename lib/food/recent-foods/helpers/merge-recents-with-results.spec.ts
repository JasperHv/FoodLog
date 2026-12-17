import { describe, expect, it } from "@jest/globals"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import type { Food } from "@lib/supabase/api"
import { mergeRecentsWithResults } from "./merge-recents-with-results"

const recent = (id: string, barcode: string | null): Food =>
  ({ id, name: `Recent ${id}`, barcode }) as Food

const result = (name: string, barcode?: string): FoodRowInput =>
  ({ name, barcode, source: "off" }) as FoodRowInput

describe("mergeRecentsWithResults", () => {
  it("puts the recents first, then the results", () => {
    const items = mergeRecentsWithResults(
      [recent("r1", "111")],
      [result("Found A", "222"), result("Found B", "333")],
    )

    expect(items.map((i) => i.food.name)).toEqual([
      "Recent r1",
      "Found A",
      "Found B",
    ])
  })

  it("leaves out a result that is already a recent", () => {
    const items = mergeRecentsWithResults(
      [recent("r1", "111")],
      [result("Found Same", "111"), result("Found Other", "222")],
    )

    expect(items.map((i) => i.food.name)).toEqual(["Recent r1", "Found Other"])
  })

  it("leaves out a result whose barcode came up before", () => {
    const items = mergeRecentsWithResults(
      [],
      [result("First", "111"), result("Second", "111")],
    )

    expect(items.map((i) => i.food.name)).toEqual(["First"])
  })

  it("keeps a custom food (no barcode) and never matches it to a result", () => {
    const items = mergeRecentsWithResults(
      [recent("r1", null)],
      [result("Found A", "222")],
    )

    expect(items.map((i) => i.food.name)).toEqual(["Recent r1", "Found A"])
  })

  it("keeps a result that has no barcode", () => {
    const items = mergeRecentsWithResults([], [result("No code")])

    expect(items).toHaveLength(1)
  })

  it("gives every item its own key", () => {
    const items = mergeRecentsWithResults(
      [recent("r1", "111"), recent("r2", null)],
      [result("A", "222"), result("No code 1"), result("No code 2")],
    )

    const keys = items.map((i) => i.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it("returns an empty list when there is nothing", () => {
    expect(mergeRecentsWithResults([], [])).toEqual([])
  })
})
