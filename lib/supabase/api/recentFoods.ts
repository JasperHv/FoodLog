import { supabase } from "@lib/supabase/client"
import type { RecentEntry } from "./types"

/**
 * How many entries to read. The caller (`getRecentFoods` in lib/food) removes
 * duplicates and keeps 10 foods, so this must stay well above that: logging one
 * food many times would otherwise leave fewer than 10 distinct foods.
 */
const ENTRIES_TO_SCAN = 50

/**
 * Gets a user's newest diary entries, each with its food, newest first. Planned
 * entries count too. Ordered by `created_at` (when the entry was logged, not the
 * day it sits on). The same food can appear many times; that is for the caller
 * to sort out.
 *
 * `user_id` is filtered on purpose: the read policy also lets a coach see their
 * athletes' entries, so RLS alone would mix diaries.
 *
 * Note: `foods.barcode` is null only for `source = 'custom'` foods, which have
 * no UI yet. Such a food cannot open food-details by barcode.
 * @param userId The ID of the user whose diary to read.
 * @returns Up to 50 entries.
 * @throws The Supabase error if the query fails.
 */
export async function getRecentEntries(userId: string): Promise<RecentEntry[]> {
  const { data, error } = await supabase
    .from("log_entries")
    .select("food:foods(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(ENTRIES_TO_SCAN)

  if (error) throw error
  return data
}
