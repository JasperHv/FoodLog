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

/**
 * True when at least one profile has `coach_id = userId`, i.e. this user coaches
 * someone. RLS lets a coach read the profiles they coach, so the row is visible
 * to them. Throws the Supabase error if the query fails.
 */
export async function getIsCoach(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("coach_id", userId)
    .limit(1)

  if (error) throw error
  return data.length > 0
}
