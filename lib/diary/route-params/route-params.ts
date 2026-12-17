import { MEAL_SLOTS, type MealSlot } from "@lib/food/meal-slots/meal-slots"

/** A route param as expo-router gives it: a string, a list (repeated key) or missing. */
type Param = string | string[] | undefined

/**
 * Reads a `date` route param. A URL can carry anything, so only a real calendar
 * date in `YYYY-MM-DD` form is accepted.
 * @returns The date, or undefined if the param is missing or not a valid date.
 */
export function parseDateParam(value: Param): string | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return
  const [year, month, day] = value.split("-").map(Number)
  // 2026-02-31 matches the pattern; rolling it over to March shows it is not real.
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.toISOString().slice(0, 10) === value ? value : undefined
}

/**
 * Reads a `mealSlot` route param.
 * @returns The meal slot, or undefined if the param is missing or not a meal slot.
 */
export function parseMealSlotParam(value: Param): MealSlot | undefined {
  return MEAL_SLOTS.find((slot) => slot === value)
}
