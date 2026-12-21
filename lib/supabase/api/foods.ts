import type { CustomFoodRow } from "@lib/food/custom-food/parse-custom-food-form"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { supabase } from "@lib/supabase/client"
import {
  FoodNotFoundAfterSaveError,
  FoodNotUpdatedError,
} from "@lib/supabase/errors"
import { CUSTOM_FOODS_LIMIT } from "./constants"
import type { Food } from "./types"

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
 * Looks up a food in our own `foods` table by its ID.
 * @param id The food's `id`.
 * @returns The food, or null if there is none (or row level security hides it).
 * @throws The Supabase error if the query fails.
 */
export async function getFoodById(id: string): Promise<Food | null> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("id", id)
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

/**
 * Gets the custom foods, A to Z, for the local part of the food search. Everyone
 * reads the same shared catalogue, so this includes foods other people made.
 * @returns Up to 500 custom foods.
 * @throws The Supabase error if the query fails.
 */
export async function getCustomFoods(): Promise<Food[]> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("source", "custom")
    .order("name", { ascending: true })
    .limit(CUSTOM_FOODS_LIMIT)

  if (error) throw error
  return data
}

/**
 * Creates a custom food: `source` is `custom` and there is no barcode.
 * @param input What the custom food form decided (see `parseCustomFoodForm`).
 * @param userId The ID of the signed-in user. Stored as `created_by`, which row
 *   level security requires to be the signed-in user.
 * @returns The new food, with its `id`.
 * @throws The Supabase error if the insert fails.
 */
export async function createCustomFood(
  input: CustomFoodRow,
  userId: string,
): Promise<Food> {
  const { data, error } = await supabase
    .from("foods")
    .insert({ ...input, source: "custom", barcode: null, created_by: userId })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Updates a custom food. The unit is never changed: entries store their amount
 * in the food's unit, so changing it would silently change what they mean.
 * `source`, `barcode` and `created_by` are not sent either.
 *
 * Row level security only lets the creator or their coach edit a custom food,
 * and an update that matches no row is not an error, so the updated row is read
 * back: no row means the food is gone or not yours to edit, and that is thrown.
 * @param id The food's `id`.
 * @param input What the custom food form decided; its `unit` is ignored.
 * @returns The updated food.
 * @throws The Supabase error if the update fails, or a `FoodNotUpdatedError` if no food was updated.
 */
export async function updateCustomFood(
  id: string,
  input: CustomFoodRow,
): Promise<Food> {
  const { unit: _unit, ...patch } = input

  const { data, error } = await supabase
    .from("foods")
    .update(patch)
    .eq("id", id)
    .select()

  if (error) throw error
  if (data.length === 0) throw new FoodNotUpdatedError(id)
  return data[0]
}
