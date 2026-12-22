import { describe, expect, it } from "@jest/globals"
import {
  EMPTY_FORM_VALUES,
  MAX_TEXT_LENGTH,
  parseCustomFoodForm,
  type CustomFoodFormValues,
} from "./parse-custom-food-form"

const values = (patch: Partial<CustomFoodFormValues> = {}): CustomFoodFormValues => ({
  ...EMPTY_FORM_VALUES,
  name: "Pasteli",
  ...patch,
})
const withMain = (main: Partial<CustomFoodFormValues["main"]>) => ({
  main: { ...EMPTY_FORM_VALUES.main, ...main },
})

describe("parseCustomFoodForm: text and serving", () => {
  it("accepts a name alone, without nutrition", () => {
    const result = parseCustomFoodForm(values(), { showMacros: false })
    expect(result).toEqual({
      ok: true,
      row: {
        name: "Pasteli",
        brand: null,
        unit: "g",
        serving_amount: null,
        serving_label: null,
      },
    })
  })

  it("trims text and turns blank brand and label into null", () => {
    const result = parseCustomFoodForm(
      values({ name: "  Pasteli ", brand: "  ", servingLabel: " 1 bar ", servingAmount: "30" }),
      { showMacros: false },
    )
    expect(result).toMatchObject({
      ok: true,
      row: { name: "Pasteli", brand: null, serving_label: "1 bar", serving_amount: 30 },
    })
  })

  it("requires a name and caps the length", () => {
    expect(parseCustomFoodForm(values({ name: " " }), { showMacros: false })).toEqual({
      ok: false,
      errors: { name: "required" },
    })
    const long = "x".repeat(MAX_TEXT_LENGTH + 1)
    expect(parseCustomFoodForm(values({ name: long }), { showMacros: false })).toEqual({
      ok: false,
      errors: { name: "too_long" },
    })
  })

  it("needs a serving amount above 0, and one when there is a label", () => {
    const zero = parseCustomFoodForm(values({ servingAmount: "0" }), { showMacros: false })
    expect(zero).toEqual({ ok: false, errors: { servingAmount: "not_positive" } })

    const label = parseCustomFoodForm(values({ servingLabel: "1 slice" }), { showMacros: false })
    expect(label).toEqual({ ok: false, errors: { servingAmount: "amount_required" } })
  })

  it("rejects a serving amount that would be stored as 0", () => {
    const tiny = parseCustomFoodForm(values({ servingAmount: "0,001" }), { showMacros: false })
    expect(tiny).toEqual({ ok: false, errors: { servingAmount: "not_positive" } })

    const smallest = parseCustomFoodForm(values({ servingAmount: "0,005" }), { showMacros: false })
    expect(smallest).toMatchObject({ ok: true, row: { serving_amount: 0.01 } })
  })
})

describe("parseCustomFoodForm: nutrition", () => {
  it("leaves nutrition out of the row when numbers are hidden", () => {
    const result = parseCustomFoodForm(values(withMain({ kcal: "500" })), { showMacros: false })
    expect(result.ok).toBe(true)
    expect(result.ok && "kcal_per_100" in result.row).toBe(false)
    expect(result.ok && "nutrients" in result.row).toBe(false)
  })

  it("reads the eight columns, with a comma, and keeps blank as null", () => {
    const result = parseCustomFoodForm(
      values(withMain({ kcal: "539", protein: "6,3", salt: "0,107" })),
      { showMacros: true },
    )
    expect(result).toMatchObject({
      ok: true,
      row: { kcal_per_100: 539, protein_per_100: 6.3, salt_per_100: 0.107, fat_per_100: null },
    })
  })

  it("reports a bad number against its field", () => {
    const result = parseCustomFoodForm(values(withMain({ kcal: "-5", fat: "x" })), {
      showMacros: true,
    })
    expect(result).toEqual({
      ok: false,
      errors: { "main.kcal": "negative", "main.fat": "invalid_number" },
    })
  })

  it("stores micronutrients as grams per 100: mg and µg are converted", () => {
    const result = parseCustomFoodForm(
      values({ micro: { sodium: "5,3", vitaminD: "2" } }),
      { showMacros: true },
    )
    expect(result).toMatchObject({
      ok: true,
      row: { nutrients: { sodium: 0.0053, "vitamin-d": 0.000002 } },
    })
  })

  it("keeps nutrients the form does not know, and clears one that is blanked", () => {
    const result = parseCustomFoodForm(values({ micro: { sodium: "" } }), {
      showMacros: true,
      existingNutrients: { sodium: 0.4, taurine: 0.01 },
    })
    expect(result).toMatchObject({ ok: true, row: { nutrients: { taurine: 0.01 } } })
    expect(result.ok && "sodium" in (result.row.nutrients as object)).toBe(false)
  })

  it("writes folate under the key the food already uses", () => {
    const result = parseCustomFoodForm(values({ micro: { folate: "100" } }), {
      showMacros: true,
      existingNutrients: { folates: 0.00005 },
    })
    expect(result).toMatchObject({ ok: true, row: { nutrients: { folates: 0.0001 } } })
  })
})
