import { dedupeRecentFoods } from "@lib/food/recent-foods"
import { supabase } from "@lib/supabase/client"
import type { Food } from "./types"

/** How many diary entries to read. Enough to find 10 distinct foods in most cases. */
const ENTRIES_TO_SCAN = 50

/**
 * Gets the foods a user logged most recently, newest first, once per food.
 * Planned entries count too. It reads the last entries by `created_at` (when
 * the entry was logged, not the day it sits on) and removes duplicates here.
 *
 * `user_id` is filtered on purpose: the read policy also lets a coach see their
 * athletes' entries, so RLS alone would mix diaries.
 *
 * Note: `foods.barcode` is null only for `source = 'custom'` foods, which have
 * no UI yet. Such a food cannot open food-details by barcode.
 * @param userId The ID of the user whose diary to read.
 * @returns Up to 10 distinct foods.
 * @throws The Supabase error if the query fails.
 */
export async function getRecentFoods(userId: string): Promise<Food[]> {
  const { data, error } = await supabase
    .from("log_entries")
    .select("food:foods(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(ENTRIES_TO_SCAN)

  if (error) throw error
  return dedupeRecentFoods(data)
}
