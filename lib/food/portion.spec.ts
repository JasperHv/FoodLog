import { describe, expect, it } from "@jest/globals"
import {
  DEFAULT_AMOUNT,
  MAX_AMOUNT,
  getDefaultAmount,
  getUnitOptions,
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
