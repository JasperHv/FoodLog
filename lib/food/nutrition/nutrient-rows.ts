import { roundSignificant } from "@lib/food/nutrition/helpers/round-significant"
import {
  GRAMS_PER_UNIT,
  NUTRIENT_DEFS,
  type FoodNutrients,
  type NutrientDef,
  type NutrientRow,
  type NutrientUnit,
} from "./nutrient-defs"

/** Grams per 100 g/ml of a nutrient, or null when the food has no usable value. */
function getPer100(food: FoodNutrients, def: NutrientDef): number | null {
  const value =
    "column" in def
      ? food[def.column]
      : def.keys
          .map((key) => readJson(food.nutrients, key))
          .find((found) => found != null)
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null
}

function readJson(json: FoodNutrients["nutrients"], key: string): unknown {
  return json && typeof json === "object" && !Array.isArray(json)
    ? json[key]
    : undefined
}

/**
 * Turns a per-100 value in grams into the amount eaten, in the display unit.
 * Rounds last: rounding in grams first would turn 0.0000012 g into 0.
 * Example: 0.0000024 g per 100, 50 g eaten, in µg: 1.2.
 * @param per100 Grams of the nutrient per 100 g/ml of the food.
 * @param amount The amount eaten, in the food's own unit (g or ml).
 * @param unit The unit to show the result in.
 * @returns The amount of the nutrient in `unit`, rounded to 3 significant digits.
 */
function toDisplayAmount(
  per100: number,
  amount: number,
  unit: NutrientUnit,
): number {
  const grams = (per100 * amount) / 100
  const inDisplayUnit = grams / GRAMS_PER_UNIT[unit]
  return roundSignificant(inDisplayUnit)
}

/**
 * Builds the rows of the nutrition block for the picked amount: every nutrient
 * in `NUTRIENT_DEFS`, scaled to `amount` and converted to its display unit.
 * Scaling happens before rounding, so small micronutrient values do not
 * round to 0 in grams. A missing nutrient, or an invalid amount, gives null.
 * @param food The food's per-100 columns and `nutrients` JSON (grams per 100).
 * @param amount The amount eaten, in the food's own unit (g or ml), or null if invalid.
 * @returns One row per nutrient, in display order.
 */
export function buildNutrientRows(
  food: FoodNutrients,
  amount: number | null,
): NutrientRow[] {
  return NUTRIENT_DEFS.map((def) => {
    const per100 = getPer100(food, def)
    const hasValue = per100 != null && amount != null
    const value = hasValue ? toDisplayAmount(per100, amount, def.unit) : null
    return { id: def.id, unit: def.unit, value }
  })
}
