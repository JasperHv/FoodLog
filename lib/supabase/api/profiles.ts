import { supabase } from "@lib/supabase/client"

/** Loads one profile row. Throws the Supabase error if the query fails. */
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (error) throw error
  return data
}
