import type { Food, RecentEntry } from "@lib/supabase/api"

/**
 * Keeps the first row for each food, so the result is one row per food in the
 * order the entries came in.
 * @param entries Diary entries, newest first.
 * @param limit The most foods to return.
 * @returns The distinct foods, newest first.
 */
export function dedupeRecentFoods(
  entries: RecentEntry[],
  limit: number,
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
