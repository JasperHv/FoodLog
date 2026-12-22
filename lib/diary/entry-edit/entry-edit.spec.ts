import { describe, expect, it } from "@jest/globals"
import { buildEntryPatch } from "./entry-edit"

const original = { amount: 100, meal_slot: "lunch" as const }

describe("buildEntryPatch", () => {
  it("is null when nothing changed", () => {
    expect(
      buildEntryPatch(original, { amount: 100, meal_slot: "lunch" }),
    ).toBeNull()
  })

  it("contains only the amount when only the amount changed", () => {
    expect(
      buildEntryPatch(original, { amount: 150, meal_slot: "lunch" }),
    ).toEqual({ amount: 150 })
  })

  it("contains only the meal slot when only the meal changed", () => {
    expect(
      buildEntryPatch(original, { amount: 100, meal_slot: "dinner" }),
    ).toEqual({ meal_slot: "dinner" })
  })

  it("contains both when both changed", () => {
    expect(
      buildEntryPatch(original, { amount: 30.5, meal_slot: "breakfast" }),
    ).toEqual({ amount: 30.5, meal_slot: "breakfast" })
  })

  it("compares the amount at the stored precision of 2 decimals", () => {
    expect(
      buildEntryPatch(
        { amount: 12, meal_slot: "lunch" },
        {
          amount: 12.004,
          meal_slot: "lunch",
        },
      ),
    ).toBeNull()
  })

  it("sends the amount rounded to 2 decimals", () => {
    expect(
      buildEntryPatch(original, { amount: 33.333, meal_slot: "lunch" }),
    ).toEqual({ amount: 33.33 })
  })

  it.each([0, -5, NaN, 100000])(
    "is null for an amount the database rejects (%s), even if the meal changed",
    (amount) => {
      expect(
        buildEntryPatch(original, { amount, meal_slot: "dinner" }),
      ).toBeNull()
    },
  )
})
