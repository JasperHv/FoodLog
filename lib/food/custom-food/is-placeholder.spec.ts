import { describe, expect, it } from "@jest/globals"
import { isPlaceholder } from "./is-placeholder"

describe("isPlaceholder", () => {
  it("is true for a custom food without calories", () => {
    expect(isPlaceholder({ source: "custom", kcal_per_100: null })).toBe(true)
  })

  it("is false once calories are filled in, even 0", () => {
    expect(isPlaceholder({ source: "custom", kcal_per_100: 0 })).toBe(false)
  })

  it("is false for an Open Food Facts food, whatever it holds", () => {
    expect(isPlaceholder({ source: "off", kcal_per_100: null })).toBe(false)
  })
})
