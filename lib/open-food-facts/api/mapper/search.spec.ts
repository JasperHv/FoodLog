import { describe, expect, it } from "@jest/globals"
import type { SearchHit } from "../types/search"
import { searchHitToFood } from "./search"

const hit: SearchHit = {
  code: "9300675057899",
  product_name: "Coca Cola",
  brands: ["xx:Coke Zero", "xx:Coca-Cola"],
  product_quantity_unit: "ml",
  serving_size: "1 portion (250 ml)",
  serving_quantity: 250,
  nutriments: {
    "energy-kcal_100g": 43,
    carbohydrates_100g: 10.8,
    sugars_100g: 10.8,
    sodium_100g: 0.000025,
  },
}

describe("searchHitToFood", () => {
  it("maps a search hit to a foods row", () => {
    expect(searchHitToFood(hit)).toEqual({
      source: "off",
      unit: "ml",
      barcode: "9300675057899",
      name: "Coca Cola",
      brand: "Coke Zero",
      kcal_per_100: 43,
      protein_per_100: null,
      carbs_per_100: 10.8,
      sugars_per_100: 10.8,
      fat_per_100: null,
      saturated_fat_per_100: null,
      fiber_per_100: null,
      salt_per_100: null,
      nutrients: { sodium: 0.000025 },
      serving_amount: 250,
      serving_label: "1 portion (250 ml)",
    })
  })

  describe("brand", () => {
    it("drops the language prefix of the first tag", () => {
      expect(searchHitToFood({ ...hit, brands: ["xx:ferrero"] })?.brand).toBe(
        "ferrero",
      )
    })

    it("is null when there are no brands", () => {
      expect(searchHitToFood({ ...hit, brands: undefined })?.brand).toBeNull()
      expect(searchHitToFood({ ...hit, brands: [] })?.brand).toBeNull()
    })
  })

  it("maps a hit without nutrients to a row with empty nutrient columns", () => {
    const food = searchHitToFood({
      code: "6954767410494",
      product_name: "coca-cola",
      brands: ["xx:coca"],
      product_quantity_unit: "ml",
    })
    expect(food).toMatchObject({
      barcode: "6954767410494",
      kcal_per_100: null,
      protein_per_100: null,
      carbs_per_100: null,
      fat_per_100: null,
      nutrients: {},
      serving_amount: null,
      serving_label: null,
    })
  })

  it("returns null when the hit has no name", () => {
    expect(searchHitToFood({ code: "1" })).toBeNull()
  })
})
