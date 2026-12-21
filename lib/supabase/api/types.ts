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

/** A row of our `log_entries` table. */
export type LogEntry = Tables<"log_entries">

/** One diary entry together with the food it points at (what `getEntryWithFood` returns). */
export type EntryWithFood = { entry: LogEntry; food: Food }

/** The fields of an entry the user can edit, named like the columns. */
export type EditableEntryFields = Pick<LogEntry, "amount" | "meal_slot">

/** What gets saved: only the editable fields that changed. */
export type EntryPatch = Partial<EditableEntryFields>
