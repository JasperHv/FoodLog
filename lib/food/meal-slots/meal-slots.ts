import { Constants, type Enums } from "@lib/supabase/database.types"

export type MealSlot = Enums<"meal_slot">

/** All meal slots in day order (taken from the generated DB types). */
export const MEAL_SLOTS = Constants.public.Enums.meal_slot

/** Picks the meal slot to preselect for the local time of `date`. */
export function getDefaultMealSlot(date: Date): MealSlot {
  const hour = date.getHours()
  if (hour >= 5 && hour < 10) return "breakfast"
  if (hour >= 10 && hour < 12) return "snack_after_breakfast"
  if (hour >= 12 && hour < 14) return "lunch"
  if (hour >= 14 && hour < 17) return "snack_after_lunch"
  if (hour >= 17 && hour < 20) return "dinner"
  return "snack_after_dinner"
}
