import { describe, expect, it } from "@jest/globals"
import type { Food } from "@lib/supabase/api"
import { foodToFormValues } from "./food-to-form-values"
import { parseCustomFoodForm } from "./parse-custom-food-form"

const food = (patch: Partial<Food> = {}) =>
  ({
    name: "Pasteli",
    brand: null,
    unit: "g",
    serving_amount: null,
    serving_label: null,
    kcal_per_100: null,
    protein_per_100: null,
    carbs_per_100: null,
    sugars_per_100: null,
    fat_per_100: null,
    saturated_fat_per_100: null,
    fiber_per_100: null,
    salt_per_100: null,
    nutrients: {},
    ...patch,
  }) as Food

describe("foodToFormValues", () => {
  it("leaves unknown values blank, not 0", () => {
    const values = foodToFormValues(food())

    expect(values).toMatchObject({ name: "Pasteli", brand: "", servingAmount: "" })
    expect(values.main.kcal).toBe("")
    expect(values.micro).toEqual({})
  })

  it("keeps a real 0", () => {
    expect(foodToFormValues(food({ kcal_per_100: 0 })).main.kcal).toBe("0")
  })

  it("shows micronutrients in their display unit", () => {
    const values = foodToFormValues(
      food({ nutrients: { sodium: 0.0053, "vitamin-d": 0.000002, folates: 0.0001 } }),
    )

    expect(values.micro).toEqual({ sodium: "5.3", vitaminD: "2", folate: "100" })
  })

  it("gives the same row back when saved unchanged", () => {
    const original = food({
      brand: "Michel",
      serving_amount: 30,
      serving_label: "1 bar",
      kcal_per_100: 539,
      salt_per_100: 0.107,
      nutrients: { sodium: 0.0428, taurine: 0.01 },
    })

    const result = parseCustomFoodForm(foodToFormValues(original), {
      showMacros: true,
      existingNutrients: original.nutrients as Record<string, unknown>,
    })

    expect(result).toMatchObject({
      ok: true,
      row: {
        brand: "Michel",
        serving_amount: 30,
        serving_label: "1 bar",
        kcal_per_100: 539,
        salt_per_100: 0.107,
        nutrients: { sodium: 0.0428, taurine: 0.01 },
      },
    })
  })
})
