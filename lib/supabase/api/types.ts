import type { Enums, Tables } from "@lib/supabase/database.types"

/** Whether a diary entry is `planned` or already `eaten`. */
export type EntryStatus = Enums<"entry_status">


/** A row of our `profiles` table. */
export type Profile = Tables<"profiles">

/** A row of our `foods` table. */
export type Food = Tables<"foods">

/** One diary entry with its food and calculated nutrition (the `log_entries_with_nutrition` view). */
export type DayEntry = Tables<"log_entries_with_nutrition">

/** One diary entry reduced to the food it points at (what `getRecentEntries` returns). */
export type RecentEntry = { food: Food }
