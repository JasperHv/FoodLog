import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import type { Food } from "@lib/supabase/api"

/** One row of the search list, with a key that is unique in the list. */
export type FoodListItem = { key: string; food: FoodRowInput }

/**
 * Builds the one list the search screen shows: the user's recent foods first,
 * then the Open Food Facts results. A result whose barcode is already in the
 * list is left out, so a food the user logged before is shown once, in the
 * recents. Foods without a barcode (custom foods) never match a result.
 * @param recents The recent foods to show, in order.
 * @param results The Open Food Facts results, in order.
 * @returns The recents followed by the results that are not in the list yet.
 */
export function mergeRecentsWithResults(
  recents: Food[],
  results: FoodRowInput[],
): FoodListItem[] {
  const items: FoodListItem[] = recents.map((food) => ({
    key: food.id,
    food,
  }))
  const seen = new Set(recents.flatMap((food) => food.barcode ?? []))

  results.forEach((food, index) => {
    if (food.barcode) {
      if (seen.has(food.barcode)) return
      seen.add(food.barcode)
    }
    items.push({ key: food.barcode ?? `result-${index}`, food })
  })

  return items
}
