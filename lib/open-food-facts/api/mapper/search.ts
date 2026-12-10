import type { SearchHit } from "../types/search"
import { toFoodRow, type FoodRowInput } from "./shared"

/**
 * Search lists brands as tags ("xx:ferrero"): drop the language prefix
 * and keep the first one.
 */
function firstBrand(brands: string[] | undefined): string | null {
  return brands?.[0]?.replace(/^[a-z]{2,3}:/, "").trim() || null
}

/**
 * Maps a search result to a `foods` row.
 * Many hits have no nutrients, so the nutrient columns can all be null.
 * @param hit A result from `searchProducts`.
 * @returns The row to insert (without `created_by`), or null if the hit has no name.
 */
export function searchHitToFood(hit: SearchHit): FoodRowInput | null {
  return toFoodRow(hit, firstBrand(hit.brands))
}
