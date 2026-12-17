import { getProductByBarcode } from "@lib/open-food-facts/api"
import { productToFood } from "@lib/open-food-facts/api/mapper/products"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { addLogEntry, getFoodByCode, saveFood } from "@lib/supabase/api"
import type { Food } from "@lib/supabase/api"
import { toLocalDateString } from "@lib/date/local-date"
import type { MealSlot } from "@lib/food/meal-slots/meal-slots"

/**
 * A food the detail screen can show: a row from our `foods` table (has an `id`),
 * or a product from Open Food Facts that is not saved yet (no `id`).
 */
export type ResolvedFood = Food | FoodRowInput

/** What `addFoodToDiary` needs to log a food. */
export type AddFoodToDiaryInput = {
  food: ResolvedFood
  /** In the food's own unit (g or ml), as `toStoredAmount` returns it. */
  amount: number
  mealSlot: MealSlot
  /** The moment of eating. Its local date becomes `entry_date`, the moment itself `eaten_at`. */
  date: Date
  /** The signed-in user. Both the owner and the adder of the entry. */
  userId: string
}

/**
 * Finds the food for a product code: our own `foods` table first, then Open Food Facts.
 * A food we already have is returned without calling Open Food Facts.
 * @param code The product code of a search result.
 * @returns The food, or null if Open Food Facts does not know the product or it has no name.
 * @throws The Supabase error if our lookup fails.
 * @throws InvalidBarcodeError or Error if the Open Food Facts request fails.
 */
export async function findFood(code: string): Promise<ResolvedFood | null> {
  const saved = await getFoodByCode(code)
  if (saved) return saved

  const product = await getProductByBarcode(code)
  if (!product) return null

  return productToFood(product)
}

/**
 * Logs a food as eaten: saves it in our `foods` table if it has no `id` yet, then
 * inserts the diary entry. The two requests are not atomic: if the entry fails,
 * the saved food stays, which is harmless.
 * @param input The food, the amount, the meal slot, the date and the user.
 * @throws The Supabase error if saving the food or inserting the entry fails.
 */
export async function addFoodToDiary({
  food,
  amount,
  mealSlot,
  date,
  userId,
}: AddFoodToDiaryInput): Promise<void> {
  const foodId = food.id ?? (await saveFood(food, userId)).id

  await addLogEntry(
    {
      user_id: userId,
      food_id: foodId,
      entry_date: toLocalDateString(date),
      eaten_at: date.toISOString(),
      meal_slot: mealSlot,
      amount,
      status: "eaten",
    },
    userId,
  )
}
