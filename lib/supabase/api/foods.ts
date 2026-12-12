import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { supabase } from "@lib/supabase/client"
import type { Tables } from "@lib/supabase/database.types"
import { FoodNotFoundAfterSaveError } from "@lib/supabase/errors"

/** A row of our `foods` table. */
export type Food = Tables<"foods">

/**
 * Looks up a food in our own `foods` table by its product code.
 * @param code The product code, stored as `foods.barcode`.
 * @returns The food, or null if our table does not have it yet.
 * @throws The Supabase error if the query fails.
 */
export async function getFoodByCode(code: string): Promise<Food | null> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("barcode", code)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * Saves a food in our `foods` table, unless its product code is already there.
 * Foods are shared: every user reads the same rows. An existing row is left as it is.
 * A new row comes back from the insert. For an existing one the insert returns
 * nothing, so the food is looked up by its code instead.
 * @param input The food to save, without `created_by`. It needs a `barcode`.
 * @param userId The ID of the user saving the food. Stored as `created_by` (who added
 *   it first), it does not limit who can see the food.
 * @returns The saved food, or the one that was already there.
 * @throws The Supabase error if a query fails, or an Error if the food has no
 *   barcode or cannot be found after saving.
 */
export async function saveFood(
  input: FoodRowInput,
  userId: string,
): Promise<Food> {
  const code = input.barcode
  if (!code) throw new Error("Cannot save a food without a barcode")

  const { data, error } = await supabase
    .from("foods")
    .upsert(
      { ...input, created_by: userId },
      { onConflict: "barcode", ignoreDuplicates: true },
    )
    .select()
    .maybeSingle()

  if (error) throw error
  if (data) return data

  const existing = await getFoodByCode(code)
  if (!existing) throw new FoodNotFoundAfterSaveError(code)
  return existing
}
