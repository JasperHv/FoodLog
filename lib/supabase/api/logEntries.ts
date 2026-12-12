import { supabase } from "@lib/supabase/client"
import type { Tables, TablesInsert } from "@lib/supabase/database.types"

type LogEntryInput = Omit<TablesInsert<"log_entries">, "created_by">

type DayEntry = Tables<"log_entries_with_nutrition">

/**
 * Inserts one diary entry on behalf of `createdBy`.
 * @param logEntry The entry to insert, without `created_by`.
 * @param createdBy The ID of the user adding the entry (must be the signed-in user).
 * @throws If the insert fails.
 */
export async function addLogEntry(
  logEntry: LogEntryInput,
  createdBy: string,
): Promise<void> {
  const { error } = await supabase
    .from("log_entries")
    .insert({ ...logEntry, created_by: createdBy })

  if (error) throw error
}

/**
 * Gets all log entries for a specific day.
 * @param userId The ID of the user.
 * @param date The date for which to get entries.
 * @returns A list of log entries for the specified day.
 * @throws If the query fails.
 */
export async function getEntriesForDay(
  userId: string,
  date: string,
): Promise<DayEntry[]> {
  const { data, error } = await supabase
    .from("log_entries_with_nutrition")
    .select("*")
    .eq("user_id", userId)
    .eq("entry_date", date)
    .order("meal_slot", { ascending: true })
    .order("created_at", { ascending: true })

  if (error) throw error
  return data
}
