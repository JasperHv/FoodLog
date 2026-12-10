import { describe, expect, it } from "@jest/globals"
import { toAmount, toBrand, toNutrients } from "./helpers"

describe("toAmount", () => {
  it("keeps zero and positive numbers", () => {
    expect(toAmount(0)).toBe(0)
    expect(toAmount(12.5)).toBe(12.5)
  })

  it("returns null for negatives, NaN, Infinity and non-numbers", () => {
    expect(toAmount(-1)).toBeNull()
    expect(toAmount(NaN)).toBeNull()
    expect(toAmount(Infinity)).toBeNull()
    expect(toAmount("5")).toBeNull()
    expect(toAmount(undefined)).toBeNull()
  })
})

describe("toBrand", () => {
  it("takes the first entry of a comma separated string", () => {
    expect(toBrand("Ferrero, Nutella")).toBe("Ferrero")
  })

  it("drops the language prefix of the first search tag", () => {
    expect(toBrand(["xx:ferrero", "xx:nutella"])).toBe("ferrero")
  })

  it("returns null when there is no usable brand", () => {
    expect(toBrand(undefined)).toBeNull()
    expect(toBrand("")).toBeNull()
    expect(toBrand([])).toBeNull()
  })
})

describe("toNutrients", () => {
  it("strips the _100g suffix and keeps non-main nutrients", () => {
    expect(toNutrients({ sodium_100g: 0.04 })).toEqual({ sodium: 0.04 })
  })

  it("skips main nutrients, non-nutrients and derived values", () => {
    expect(
      toNutrients({
        proteins_100g: 5,
        energy_100g: 2000,
        alcohol_100g: 4,
        "fat-estimate-from-ingredients_100g": 3,
        "carbon-footprint_100g": 9,
      }),
    ).toEqual({})
  })

  it("skips keys without _100g and invalid amounts", () => {
    expect(toNutrients({ sodium: 1, zinc_100g: -1 })).toEqual({})
  })
})
