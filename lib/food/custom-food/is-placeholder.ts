import type { Food } from "@lib/supabase/api"

/**
 * Tells whether a food is a custom food that still needs its nutrition: it has
 * no calories. This is the same test `daily_totals` uses for
 * `entries_missing_data`, so a placeholder is exactly what makes a total too low.
 * @param food The food's source and calories per 100.
 * @returns True for a custom food without calories; false for any Open Food Facts food.
 */
export function isPlaceholder(food: {
  source: Food["source"]
  kcal_per_100?: number | null
}): boolean {
  return food.source === "custom" && food.kcal_per_100 == null
}
