import { roundTo } from "@lib/food/helpers/round"
import { GRAMS_PER_UNIT } from "@lib/food/nutrition/nutrient-defs"
import type { Food } from "@lib/supabase/api"
import {
  EMPTY_FORM_VALUES,
  MAIN_FIELDS,
  MICRO_DEFS,
  type CustomFoodFormValues,
} from "./parse-custom-food-form"

/** A number as form text; null and undefined are a blank field, never "0". */
const toText = (value: number | null | undefined) =>
  value == null ? "" : String(value)

/**
 * The reverse of `parseCustomFoodForm`: fills the form with a food's current
 * values, to edit it. Micronutrients are stored in grams per 100 and shown in
 * their display unit (mg or µg).
 * @param food The custom food being edited.
 * @returns The text for every field; unknown values are blank.
 */
export function foodToFormValues(food: Food): CustomFoodFormValues {
  const nutrients = (food.nutrients ?? {}) as Record<string, unknown>

  const main = { ...EMPTY_FORM_VALUES.main }
  for (const { id, column } of MAIN_FIELDS) main[id] = toText(food[column])

  const micro: CustomFoodFormValues["micro"] = {}
  for (const def of MICRO_DEFS) {
    const key = def.keys.find((k) => typeof nutrients[k] === "number")
    if (!key) continue
    // Float noise: 0.0053 g is 5.3 mg, not 5.300000000000001.
    micro[def.id] = String(
      roundTo((nutrients[key] as number) / GRAMS_PER_UNIT[def.unit], 6),
    )
  }

  return {
    name: food.name,
    brand: food.brand ?? "",
    unit: food.unit,
    servingAmount: toText(food.serving_amount),
    servingLabel: food.serving_label ?? "",
    main,
    micro,
  }
}
