import type { Tables } from "@lib/supabase/database.types"

/** A row of our `foods` table. */
export type Food = Tables<"foods">

/** One diary entry with its food and calculated nutrition (the `log_entries_with_nutrition` view). */
export type DayEntry = Tables<"log_entries_with_nutrition">

/** One diary entry reduced to the food it points at (what `getRecentEntries` returns). */
export type RecentEntry = { food: Food }
