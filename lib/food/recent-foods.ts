import { type Food, getRecentEntries } from "@lib/supabase/api"
import { dedupeRecentFoods } from "./helpers/dedupe-recent-foods"

/** How many recent foods to show. */
export const RECENT_FOODS_LIMIT = 10

/**
 * Gets the foods a user logged most recently, newest first, once per food.
 * Planned entries count too.
 * @param userId The ID of the user whose diary to read.
 * @returns Up to `RECENT_FOODS_LIMIT` distinct foods.
 * @throws The Supabase error if the query fails.
 */
export async function getRecentFoods(userId: string): Promise<Food[]> {
  const entries = await getRecentEntries(userId)
  return dedupeRecentFoods(entries, RECENT_FOODS_LIMIT)
}
