import type { Food } from "@lib/supabase/api/types"

/** How many recent foods to show. */
export const RECENT_FOODS_LIMIT = 10

/** One diary entry with the food it points at. */
export type RecentEntry = { food: Food }

/**
 * Keeps the first row for each food, so the result is one row per food in the
 * order the entries came in. Pure, so it can be tested without Supabase.
 * @param entries Diary entries, newest first.
 * @param limit The most foods to return.
 * @returns The distinct foods, newest first.
 */
export function dedupeRecentFoods(
  entries: RecentEntry[],
  limit: number = RECENT_FOODS_LIMIT,
): Food[] {
  const seen = new Set<string>()
  const foods: Food[] = []

  for (const { food } of entries) {
    if (seen.has(food.id)) continue
    seen.add(food.id)
    foods.push(food)
    if (foods.length === limit) break
  }

  return foods
}
