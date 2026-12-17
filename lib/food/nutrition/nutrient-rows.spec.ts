import { describe, expect, it } from "@jest/globals"
import { NUTRIENT_DEFS } from "./nutrient-defs"
import { buildNutrientRows } from "./nutrient-rows"

const rowOf = (
  food: Parameters<typeof buildNutrientRows>[0],
  amount: number | null,
  id: string,
) => buildNutrientRows(food, amount).find((row) => row.id === id)

describe("buildNutrientRows", () => {
  it("always returns every nutrient, in order", () => {
    const rows = buildNutrientRows({}, 100)

    expect(rows.map((row) => row.id)).toEqual(NUTRIENT_DEFS.map((d) => d.id))
  })

  it("scales a real column to the amount, in grams", () => {
    expect(rowOf({ sugars_per_100: 10 }, 50, "sugars")).toEqual({
      id: "sugars",
      unit: "g",
      value: 5,
    })
  })

  it("converts the JSON's grams to the display unit", () => {
    expect(rowOf({ nutrients: { sodium: 0.4 } }, 100, "sodium")?.value).toBe(
      400,
    )
    expect(
      rowOf({ nutrients: { "vitamin-b12": 0.0000024 } }, 50, "vitaminB12")
        ?.value,
    ).toBe(1.2)
  })

  it("does not round a small micronutrient to 0", () => {
    const value = rowOf({ nutrients: { "vitamin-d": 0.0000001 } }, 10, "vitaminD")
      ?.value

    expect(value).toBeGreaterThan(0)
  })

  it("shows a real 0 as 0", () => {
    expect(rowOf({ nutrients: { iron: 0 } }, 100, "iron")?.value).toBe(0)
  })

  it("gives null for a missing nutrient, never 0", () => {
    expect(rowOf({ nutrients: {} }, 100, "calcium")?.value).toBeNull()
    expect(rowOf({}, 100, "fiber")?.value).toBeNull()
    expect(rowOf({ fiber_per_100: null }, 100, "fiber")?.value).toBeNull()
  })

  it("ignores values that are not usable numbers", () => {
    const food = { nutrients: { zinc: "1", copper: -1, iron: null } }

    expect(rowOf(food, 100, "zinc")?.value).toBeNull()
    expect(rowOf(food, 100, "copper")?.value).toBeNull()
    expect(rowOf(food, 100, "iron")?.value).toBeNull()
  })

  it("uses the first folate key that is present", () => {
    expect(
      rowOf({ nutrients: { folates: 0.0001 } }, 100, "folate")?.value,
    ).toBe(100)
    expect(
      rowOf(
        { nutrients: { "vitamin-b9": 0.0002, folates: 0.0001 } },
        100,
        "folate",
      )?.value,
    ).toBe(200)
  })

  it("gives null everywhere for an invalid amount", () => {
    const rows = buildNutrientRows(
      { sugars_per_100: 10, nutrients: { sodium: 0.4 } },
      null,
    )

    expect(rows.every((row) => row.value === null)).toBe(true)
  })

  it("does not crash on a nutrients JSON that is not an object", () => {
    expect(rowOf({ nutrients: [1, 2] }, 100, "iron")?.value).toBeNull()
    expect(rowOf({ nutrients: null }, 100, "iron")?.value).toBeNull()
  })
})
