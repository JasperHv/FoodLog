import { describe, expect, it } from "@jest/globals"
import { needsNutrition } from "./needs-nutrition"

describe("needsNutrition", () => {
  it("is true for a custom food without calories", () => {
    expect(needsNutrition({ source: "custom", kcal_per_100: null })).toBe(true)
  })

  it("is false once calories are filled in, even 0", () => {
    expect(needsNutrition({ source: "custom", kcal_per_100: 0 })).toBe(false)
  })

  it("is false for an Open Food Facts food, whatever it holds", () => {
    expect(needsNutrition({ source: "off", kcal_per_100: null })).toBe(false)
  })
})
