import { supabase } from "@lib/supabase/client"
import type { TablesInsert } from "@lib/supabase/database.types"
import { EntryNotFoundError } from "@lib/supabase/errors"
import type { DayEntry, EntryStatus } from "./types"

type LogEntryInput = Omit<TablesInsert<"log_entries">, "created_by">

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

/**
 * Marks one entry as `planned` or `eaten`. The database sets or clears
 * `eaten_at` itself (the `sync_eaten_at` trigger).
 *
 * Row level security hides rows you may not edit, and an update that matches no
 * row is not an error, so the updated rows are read back: no row means the
 * entry is gone or not yours to edit, and that is thrown.
 * @param id The ID of the entry.
 * @param status The new status.
 * @throws The Supabase error if the update fails, or an Error if no entry was updated.
 */
export async function updateEntryStatus(
  id: string,
  status: EntryStatus,
): Promise<void> {
  const { data, error } = await supabase
    .from("log_entries")
    .update({ status })
    .eq("id", id)
    .select("id")

  if (error) throw error
  if (data.length === 0) {
    throw new Error(`Entry ${id} was not updated: not found or not editable`)
  }
}

/**
 * Deletes one diary entry.
 *
 * Row level security hides rows you may not delete, and a delete that matches
 * no row is not an error, so the deleted rows are read back: no row means the
 * entry is already gone or not yours to delete, and that is thrown.
 * @param id The ID of the entry.
 * @throws The Supabase error if the delete fails, or an `EntryNotFoundError` if no entry was deleted.
 */
export async function deleteLogEntry(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("log_entries")
    .delete()
    .eq("id", id)
    .select("id")

  if (error) throw error
  if (data.length === 0) {
    throw new EntryNotFoundError(id, "deleted")
  }
}
