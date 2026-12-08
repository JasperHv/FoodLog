import { createClient } from "@supabase/supabase-js"
import { Database } from "../../database.types"

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase URL and/or key are missing")
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey)
