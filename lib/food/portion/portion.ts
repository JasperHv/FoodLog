import type { Enums, TablesInsert } from "@lib/supabase/database.types"
import { roundTo } from "@lib/food/helpers/round"

/** The columns of a food that the portion input needs. */
export type FoodPortion = Pick<
  TablesInsert<"foods">,
  "unit" | "serving_amount" | "serving_label"
>

/** The food's own unit (g or ml). */
export type FoodUnit = Enums<"food_unit">

/** What the user can pick in the unit dropdown. */
export type PortionUnit = FoodUnit | "serving"

/** Largest amount `log_entries.amount` (numeric(7,2)) can hold. */
export const MAX_AMOUNT = 99999.99

/** Amount to start with when the food has no serving size. */
export const DEFAULT_AMOUNT = 100

/** Decimals `log_entries.amount` keeps. */
const AMOUNT_DECIMALS = 2

/**
 * Gets the unit the amount is stored in.
 * @param food The food's unit and serving info.
 * @returns The food's own unit; the database defaults to g.
 */
export function getFoodUnit(food: FoodPortion): FoodUnit {
  return food.unit ?? "g"
}

/**
 * Tells whether the food has a usable serving size.
 * @param food The food's unit and serving info.
 * @returns True if `serving_amount` is set and above 0.
 */
export function hasServing(food: FoodPortion): boolean {
  return food.serving_amount != null && food.serving_amount > 0
}

/**
 * Lists the units the user can pick, the food's own unit first.
 * @param food The food's unit and serving info.
 * @returns The unit, plus "serving" only if the food has a serving size.
 */
export function getUnitOptions(food: FoodPortion): PortionUnit[] {
  const unit = getFoodUnit(food)
  return hasServing(food) ? [unit, "serving"] : [unit]
}

/**
 * Gets the amount the field starts with, in the food's own unit.
 * @param food The food's unit and serving info.
 * @returns The serving size if known, otherwise 100.
 */
export function getDefaultAmount(food: FoodPortion): number {
  return hasServing(food) ? (food.serving_amount as number) : DEFAULT_AMOUNT
}

/** What the amount field and the unit dropdown start with. */
export type DefaultPortion = { amount: number; unit: PortionUnit }

/**
 * Gets what the details screen starts with.
 * - A custom food with a serving size starts at one serving: the serving size
 *   was typed on purpose ("1 slice = 25 g"), so "1 serving" is what is wanted.
 * - Any other food with a serving size starts at that size in the food's own
 *   unit. Open Food Facts serving sizes are less reliable (odd portions), so the
 *   number is shown as it is.
 * - A food without a serving size starts at 100 of the food's own unit.
 * @param food The food's source, unit and serving info.
 * @returns The amount and the unit to start with.
 */
export function getDefaultPortion(
  food: FoodPortion & { source?: Enums<"food_source"> },
): DefaultPortion {
  if (food.source === "custom" && hasServing(food)) {
    return { amount: 1, unit: "serving" }
  }
  return { amount: getDefaultAmount(food), unit: getFoodUnit(food) }
}

/**
 * Turns the text in the amount field into a number. Accepts a comma as the
 * decimal separator ("1,5"). Does not validate: pass the result to
 * `validateAmount`.
 * @param text What the user typed.
 * @returns The number; 0 for an empty field and NaN for text that is not a number.
 */
export function parseAmount(text: string): number {
  return Number(text.replace(",", "."))
}

/**
 * Converts what the user typed to the amount that gets stored (in g or ml).
 * Example: 2 servings of 30 g gives 60.
 * @param amount The number in the field.
 * @param unit The unit picked in the dropdown.
 * @param food The food's unit and serving info.
 * @returns The amount in the food's own unit, rounded to 2 decimals.
 * @throws If "serving" is picked for a food without a serving size.
 */
export function toStoredAmount(
  amount: number,
  unit: PortionUnit,
  food: FoodPortion,
): number {
  if (unit !== "serving") return roundTo(amount, AMOUNT_DECIMALS)

  if (!hasServing(food)) {
    throw new Error("This food has no serving size")
  }
  return roundTo(amount * (food.serving_amount as number), AMOUNT_DECIMALS)
}

/** Decimals an amount in servings keeps (1.5 servings), like `AMOUNT_DECIMALS` for g/ml. */
const SERVING_DECIMALS = 2

/**
 * Converts the number in the amount field when the user switches unit, so the
 * same quantity stays on screen: 30 g becomes 1 serving of 30 g, and back.
 * Example: 2 servings of 30 g gives 60 g; 45 g gives 1.5 servings.
 * @param amount The number in the field, in the unit that was picked before.
 * @param from The unit that was picked before.
 * @param to The unit that is picked now.
 * @param food The food's unit and serving info.
 * @returns The amount in the new unit, rounded to 2 decimals; unchanged if the
 *   unit did not change. Null if there is nothing to convert: `amount` is not a
 *   finite number, the food has no serving size, or the switch is between g and
 *   ml (that needs the food's density, which we do not have).
 */
export function convertAmountForUnit(
  amount: number,
  from: PortionUnit,
  to: PortionUnit,
  food: FoodPortion,
): number | null {
  if (!Number.isFinite(amount)) return null
  if (from === to) return amount

  const involvesServing = from === "serving" || to === "serving"
  if (!involvesServing || !hasServing(food)) return null

  const servingSize = food.serving_amount as number
  return to === "serving"
    ? roundTo(amount / servingSize, SERVING_DECIMALS)
    : roundTo(amount * servingSize, AMOUNT_DECIMALS)
}

/** Result of `validateAmount`. */
export type AmountValidation =
  | { valid: true; amount: number }
  | { valid: false; reason: "not_positive" | "too_large" }

/**
 * Checks a stored amount against what the database accepts.
 * @param amount The amount in the food's own unit (g or ml).
 * @returns The amount rounded to 2 decimals if valid, otherwise the reason.
 *   A value that rounds to 0 (like 0.004) is "not_positive".
 */
export function validateAmount(amount: number): AmountValidation {
  const rounded = roundTo(amount, AMOUNT_DECIMALS)

  if (!(rounded > 0)) return { valid: false, reason: "not_positive" }
  if (rounded > MAX_AMOUNT) return { valid: false, reason: "too_large" }
  return { valid: true, amount: rounded }
}
