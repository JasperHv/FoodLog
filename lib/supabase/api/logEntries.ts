import { supabase } from "@lib/supabase/client"
import type { TablesInsert } from "@lib/supabase/database.types"

type LogEntryInput = TablesInsert<"log_entries">

/**
 * Inserts one diary entry.
 * @param logEntry The entry to insert.
 * @throws If the insert fails.
 */
export async function addLogEntry(logEntry: LogEntryInput): Promise<void> {
  const { error } = await supabase.from("log_entries").insert(logEntry)

  if (error) throw error
}
