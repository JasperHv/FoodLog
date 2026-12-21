import { describe, expect, it } from "@jest/globals"
import {
  DEFAULT_AMOUNT,
  MAX_AMOUNT,
  convertAmountForUnit,
  getDefaultAmount,
  getDefaultPortion,
  getUnitOptions,
  parseAmount,
  toStoredAmount,
  validateAmount,
} from "./portion"

const withServing = {
  unit: "g",
  serving_amount: 30,
  serving_label: "1 bar",
} as const
const noServing = {
  unit: "g",
  serving_amount: null,
  serving_label: null,
} as const
const drink = { unit: "ml", serving_amount: 250 } as const

describe("getUnitOptions", () => {
  it("offers only the food's unit when there is no serving size", () => {
    expect(getUnitOptions(noServing)).toEqual(["g"])
    expect(getUnitOptions({ unit: "ml" })).toEqual(["ml"])
  })

  it("adds servings when the food has a serving size", () => {
    expect(getUnitOptions(withServing)).toEqual(["g", "serving"])
    expect(getUnitOptions(drink)).toEqual(["ml", "serving"])
  })

  it("treats a serving size of 0 as none", () => {
    expect(getUnitOptions({ unit: "g", serving_amount: 0 })).toEqual(["g"])
  })

  it("defaults to g when the unit is not set", () => {
    expect(getUnitOptions({})).toEqual(["g"])
  })
})

describe("getDefaultAmount", () => {
  it("starts at the serving size", () => {
    expect(getDefaultAmount(withServing)).toBe(30)
    expect(getDefaultAmount(drink)).toBe(250)
  })

  it("starts at 100 when the serving size is unknown", () => {
    expect(getDefaultAmount(noServing)).toBe(DEFAULT_AMOUNT)
    expect(getDefaultAmount({ unit: "g", serving_amount: 0 })).toBe(100)
  })
})

describe("getDefaultPortion", () => {
  it("starts a custom food with a serving size at one serving", () => {
    expect(getDefaultPortion({ ...withServing, source: "custom" })).toEqual({
      amount: 1,
      unit: "serving",
    })
    expect(getDefaultPortion({ ...drink, source: "custom" })).toEqual({
      amount: 1,
      unit: "serving",
    })
  })

  it("starts any other food at its serving size in its own unit", () => {
    expect(getDefaultPortion({ ...withServing, source: "off" })).toEqual({
      amount: 30,
      unit: "g",
    })
    expect(getDefaultPortion({ ...drink, source: "off" })).toEqual({
      amount: 250,
      unit: "ml",
    })
  })

  it("starts at 100 of the food's unit when the serving size is unknown", () => {
    expect(getDefaultPortion({ ...noServing, source: "custom" })).toEqual({
      amount: 100,
      unit: "g",
    })
    expect(
      getDefaultPortion({ unit: "ml", serving_amount: 0, source: "custom" }),
    ).toEqual({ amount: 100, unit: "ml" })
  })
})

describe("toStoredAmount", () => {
  it("passes g and ml through unchanged", () => {
    expect(toStoredAmount(50, "g", withServing)).toBe(50)
    expect(toStoredAmount(330, "ml", drink)).toBe(330)
  })

  it("multiplies servings by the serving size", () => {
    expect(toStoredAmount(2, "serving", withServing)).toBe(60)
    expect(toStoredAmount(0.5, "serving", drink)).toBe(125)
  })

  it("rounds to 2 decimals", () => {
    expect(toStoredAmount(1.005, "g", noServing)).toBe(1.01)
    expect(toStoredAmount(0.333, "serving", withServing)).toBe(9.99)
  })

  it("throws for servings on a food without a serving size", () => {
    expect(() => toStoredAmount(1, "serving", noServing)).toThrow()
  })
})

describe("validateAmount", () => {
  it("accepts a normal amount", () => {
    expect(validateAmount(50)).toEqual({ valid: true, amount: 50 })
  })

  it("returns the amount rounded to 2 decimals", () => {
    expect(validateAmount(1.005)).toEqual({ valid: true, amount: 1.01 })
  })

  it("rejects 0 and negative amounts", () => {
    expect(validateAmount(0)).toEqual({ valid: false, reason: "not_positive" })
    expect(validateAmount(-5)).toEqual({ valid: false, reason: "not_positive" })
  })

  it("rejects an amount that rounds to 0", () => {
    expect(validateAmount(0.004)).toEqual({
      valid: false,
      reason: "not_positive",
    })
  })

  it("accepts the smallest storable amount", () => {
    expect(validateAmount(0.01)).toEqual({ valid: true, amount: 0.01 })
  })

  it("accepts the largest storable amount and rejects above it", () => {
    expect(validateAmount(MAX_AMOUNT)).toEqual({
      valid: true,
      amount: MAX_AMOUNT,
    })
    expect(validateAmount(100000)).toEqual({
      valid: false,
      reason: "too_large",
    })
  })

  it("rejects NaN and Infinity", () => {
    expect(validateAmount(NaN)).toEqual({
      valid: false,
      reason: "not_positive",
    })
    expect(validateAmount(Infinity)).toEqual({
      valid: false,
      reason: "too_large",
    })
  })
})

describe("convertAmountForUnit", () => {
  it("converts g to servings", () => {
    expect(convertAmountForUnit(60, "g", "serving", withServing)).toBe(2)
    expect(convertAmountForUnit(45, "g", "serving", withServing)).toBe(1.5)
  })

  it("converts servings to g", () => {
    expect(convertAmountForUnit(2, "serving", "g", withServing)).toBe(60)
    expect(convertAmountForUnit(1.5, "serving", "g", withServing)).toBe(45)
  })

  it("converts ml to servings and back for a drink", () => {
    expect(convertAmountForUnit(500, "ml", "serving", drink)).toBe(2)
    expect(convertAmountForUnit(2, "serving", "ml", drink)).toBe(500)
  })

  it("rounds to 2 decimals", () => {
    expect(convertAmountForUnit(100, "g", "serving", withServing)).toBe(3.33)
    expect(convertAmountForUnit(0.333, "serving", "g", withServing)).toBe(9.99)
  })

  it("returns the amount unchanged when the unit does not change", () => {
    expect(convertAmountForUnit(30.123, "g", "g", withServing)).toBe(30.123)
    expect(convertAmountForUnit(3, "serving", "serving", withServing)).toBe(3)
  })

  it("returns null when the food has no serving size", () => {
    expect(convertAmountForUnit(30, "g", "serving", noServing)).toBeNull()
    expect(convertAmountForUnit(1, "serving", "g", noServing)).toBeNull()
    expect(
      convertAmountForUnit(1, "serving", "g", { unit: "g", serving_amount: 0 }),
    ).toBeNull()
  })

  it("returns null for g to ml, which needs a density", () => {
    expect(convertAmountForUnit(30, "g", "ml", withServing)).toBeNull()
  })

  it("returns null for an amount that is not a finite number", () => {
    expect(convertAmountForUnit(NaN, "g", "serving", withServing)).toBeNull()
    expect(
      convertAmountForUnit(Infinity, "g", "serving", withServing),
    ).toBeNull()
  })

  it("keeps 0 as 0", () => {
    expect(convertAmountForUnit(0, "g", "serving", withServing)).toBe(0)
  })
})

describe("parseAmount", () => {
  it("parses a whole number", () => {
    expect(parseAmount("60")).toBe(60)
  })

  it("accepts a dot as the decimal separator", () => {
    expect(parseAmount("1.5")).toBe(1.5)
  })

  it("accepts a comma as the decimal separator", () => {
    expect(parseAmount("1,5")).toBe(1.5)
  })

  it("ignores surrounding spaces", () => {
    expect(parseAmount(" 2 ")).toBe(2)
  })

  it("gives 0 for an empty field", () => {
    expect(parseAmount("")).toBe(0)
  })

  it("gives NaN for text that is not a number", () => {
    expect(parseAmount("abc")).toBeNaN()
  })
})
