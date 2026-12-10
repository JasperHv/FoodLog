import { describe, expect, it } from "@jest/globals"
import type { Product } from "../types/products"
import { productToFood } from "./products"

const nutella: Product = {
  code: "3017620422003",
  product_name: "Nutella",
  brands: "Ferrero, Nutella",
  product_quantity_unit: "g",
  serving_size: "15 g",
  serving_quantity: 15,
  nutriments: {
    "energy-kcal_100g": 539,
    "energy-kj_100g": 2252,
    fat_100g: 30.9,
    "saturated-fat_100g": 10.6,
    carbohydrates_100g: 57.5,
    sugars_100g: 56.3,
    proteins_100g: 6.3,
    fiber_100g: 0,
    salt_100g: 0.107,
    sodium_100g: 0.0428,
  },
}

describe("productToFood", () => {
  it("maps a full product to a foods row", () => {
    expect(productToFood(nutella)).toEqual({
      source: "off",
      unit: "g",
      barcode: "3017620422003",
      name: "Nutella",
      brand: "Ferrero",
      kcal_per_100: 539,
      protein_per_100: 6.3,
      carbs_per_100: 57.5,
      sugars_per_100: 56.3,
      fat_per_100: 30.9,
      saturated_fat_per_100: 10.6,
      fiber_per_100: 0,
      salt_per_100: 0.107,
      nutrients: { sodium: 0.0428 },
      serving_amount: 15,
      serving_label: "15 g",
    })
  })

  describe("name", () => {
    it("returns null when the product has no name", () => {
      expect(productToFood({ code: "1" })).toBeNull()
    })

    it("returns null when the name is only whitespace", () => {
      expect(productToFood({ code: "1", product_name: "   " })).toBeNull()
    })

    it("trims the name", () => {
      expect(
        productToFood({ code: "1", product_name: " Nutella " })?.name,
      ).toBe("Nutella")
    })
  })

  describe("brand", () => {
    it("keeps the first of a comma separated list", () => {
      expect(productToFood(nutella)?.brand).toBe("Ferrero")
    })

    it("is null when there are no brands", () => {
      expect(productToFood({ ...nutella, brands: undefined })?.brand).toBeNull()
      expect(productToFood({ ...nutella, brands: "" })?.brand).toBeNull()
    })
  })

  describe("unit", () => {
    it("is ml for a drink", () => {
      const food = productToFood({ ...nutella, product_quantity_unit: "ml" })
      expect(food?.unit).toBe("ml")
    })

    it("falls back to serving_quantity_unit", () => {
      const food = productToFood({
        code: "1",
        product_name: "Cola",
        serving_quantity_unit: "ml",
      })
      expect(food?.unit).toBe("ml")
    })

    it("defaults to g", () => {
      expect(productToFood({ code: "1", product_name: "x" })?.unit).toBe("g")
    })
  })

  describe("main nutrients", () => {
    it("keeps a missing value as null, not 0", () => {
      const food = productToFood({
        code: "1",
        product_name: "Cola",
        nutriments: { "energy-kcal_100g": 44 },
      })
      expect(food?.kcal_per_100).toBe(44)
      expect(food?.fiber_per_100).toBeNull()
      expect(food?.protein_per_100).toBeNull()
    })

    it("keeps a real 0", () => {
      expect(productToFood(nutella)?.fiber_per_100).toBe(0)
    })

    it("is null for a negative value", () => {
      const food = productToFood({
        code: "1",
        product_name: "x",
        nutriments: { fat_100g: -1 },
      })
      expect(food?.fat_per_100).toBeNull()
    })

    it("is all null when the product has no nutriments", () => {
      const food = productToFood({ code: "1", product_name: "x" })
      expect(food).toMatchObject({
        kcal_per_100: null,
        protein_per_100: null,
        carbs_per_100: null,
        sugars_per_100: null,
        fat_per_100: null,
        saturated_fat_per_100: null,
        fiber_per_100: null,
        salt_per_100: null,
        nutrients: {},
      })
    })
  })

  describe("nutrients json", () => {
    const nutrientsOf = (nutriments: Product["nutriments"]) =>
      productToFood({ code: "1", product_name: "x", nutriments })?.nutrients

    it("strips the _100g suffix", () => {
      expect(
        nutrientsOf({ sodium_100g: 0.4, "vitamin-c_100g": 0.0053 }),
      ).toEqual({ sodium: 0.4, "vitamin-c": 0.0053 })
    })

    it("leaves out the main nutrients, which have their own columns", () => {
      expect(
        nutrientsOf({
          "energy-kcal_100g": 1,
          proteins_100g: 1,
          carbohydrates_100g: 1,
          sugars_100g: 1,
          fat_100g: 1,
          "saturated-fat_100g": 1,
          fiber_100g: 1,
          salt_100g: 1,
        }),
      ).toEqual({})
    })

    it("leaves out values that are not grams per 100g", () => {
      expect(
        nutrientsOf({
          energy_100g: 2252,
          "energy-kj_100g": 2252,
          "nova-group_100g": 4,
          alcohol_100g: 5,
          "fruits-vegetables-nuts-estimate-from-ingredients_100g": 13,
          "carbon-footprint-from-known-ingredients_100g": 80,
        }),
      ).toEqual({})
    })

    it("leaves out keys without _100g, strings and negative numbers", () => {
      expect(
        nutrientsOf({
          sodium: 0.4,
          sodium_unit: "g",
          sodium_modifier: "~",
          calcium_100g: "0.1",
          iron_100g: -1,
        }),
      ).toEqual({})
    })
  })

  describe("column limits", () => {
    const row = (nutriments: Product["nutriments"]) =>
      productToFood({ code: "1", product_name: "x", nutriments })

    it("nulls amounts that do not fit their column", () => {
      expect(row({ "energy-kcal_100g": 100000 })?.kcal_per_100).toBeNull()
      expect(row({ salt_100g: 10000 })?.salt_per_100).toBeNull()
    })

    it("keeps the largest amounts that fit", () => {
      expect(row({ "energy-kcal_100g": 99999.99 })?.kcal_per_100).toBe(99999.99)
      expect(row({ salt_100g: 9999.999 })?.salt_per_100).toBe(9999.999)
    })

    it("excludes pH from nutrients", () => {
      expect(row({ ph_100g: 3, sodium_100g: 0.1 })?.nutrients).toEqual({
        sodium: 0.1,
      })
    })
  })

  describe("serving", () => {
    const servingOf = (serving_quantity: Product["serving_quantity"]) =>
      productToFood({ code: "1", product_name: "x", serving_quantity })
        ?.serving_amount

    it("converts a string amount to a number", () => {
      expect(servingOf("330")).toBe(330)
    })

    it("is null when missing, zero or not a number", () => {
      expect(servingOf(undefined)).toBeNull()
      expect(servingOf(0)).toBeNull()
      expect(servingOf("abc")).toBeNull()
    })

    it("is null when it rounds to zero or does not fit the column", () => {
      expect(servingOf(0.004)).toBeNull()
      expect(servingOf(100000)).toBeNull()
    })

    it("is rounded to 2 decimals", () => {
      expect(servingOf(12.345)).toBe(12.35)
    })

    it("is null for the label when there is no serving size", () => {
      expect(
        productToFood({ code: "1", product_name: "x" })?.serving_label,
      ).toBeNull()
    })
  })
})
