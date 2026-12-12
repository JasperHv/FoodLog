import { describe, expect, it } from "@jest/globals"
import { scaleNutrition } from "./nutrition"

describe("scaleNutrition", () => {
  it("scales per-100 values to the amount eaten", () => {
    const result = scaleNutrition(
      {
        kcal_per_100: 539,
        protein_per_100: 6.3,
        carbs_per_100: 57.5,
        fat_per_100: 30.9,
      },
      50,
    )

    expect(result.kcal).toBe(270)
    expect(result.protein_g).toBe(3)
    expect(result.carbs_g).toBe(29)
    expect(result.fat_g).toBe(15)
  })

  it("returns the per-100 values for an amount of 100", () => {
    expect(scaleNutrition({ kcal_per_100: 250 }, 100).kcal).toBe(250)
  })

  it("scales amounts above 100", () => {
    expect(scaleNutrition({ kcal_per_100: 250 }, 300).kcal).toBe(750)
  })

  it("keeps a missing value null, never 0", () => {
    const result = scaleNutrition({ kcal_per_100: 100 }, 50)

    expect(result.kcal).toBe(50)
    expect(result.protein_g).toBeNull()
    expect(result.salt_g).toBeNull()
  })

  it("treats null and undefined the same way", () => {
    expect(scaleNutrition({ kcal_per_100: null }, 50).kcal).toBeNull()
    expect(scaleNutrition({}, 50).kcal).toBeNull()
  })

  it("keeps a real 0 as 0", () => {
    expect(scaleNutrition({ fat_per_100: 0 }, 80).fat_g).toBe(0)
  })

  it("rounds calories and macros to whole numbers, half up", () => {
    expect(scaleNutrition({ kcal_per_100: 100.5 }, 100).kcal).toBe(101)
    expect(scaleNutrition({ protein_per_100: 1.4 }, 100).protein_g).toBe(1)
    expect(scaleNutrition({ fat_per_100: 0.4 }, 100).fat_g).toBe(0)
  })

  it("keeps 2 decimals for sugars, saturated fat and fiber, without float errors", () => {
    expect(scaleNutrition({ sugars_per_100: 1.005 }, 100).sugars_g).toBe(1.01)
    expect(scaleNutrition({ fiber_per_100: 33.333 }, 100).fiber_g).toBe(33.33)
  })

  it("rounds salt to 3 decimals like the database view", () => {
    expect(scaleNutrition({ salt_per_100: 0.0123 }, 100).salt_g).toBe(0.012)
    expect(scaleNutrition({ salt_per_100: 1.2345 }, 100).salt_g).toBe(1.235)
  })

  it("returns 0 for an amount of 0", () => {
    expect(scaleNutrition({ kcal_per_100: 539 }, 0).kcal).toBe(0)
  })
})
