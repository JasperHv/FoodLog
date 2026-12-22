import type { Food } from "@lib/supabase/api"
import { filterFoodsByText } from "./filter-foods-by-text"

/**
 * Adds the custom foods that match the typed text after the recents. A custom
 * food that is already a recent is shown once, in the recents. With no text the
 * custom foods stay hidden: the list would otherwise show the whole catalogue.
 * @param recents The recent foods that match the text, in order.
 * @param customs All custom foods.
 * @param text What the user typed.
 * @returns The recents, then the matching custom foods that are not recents.
 */
export function addMatchingCustomFoods(
  recents: Food[],
  customs: Food[],
  text: string,
): Food[] {
  if (text.trim() === "") return recents

  const seen = new Set(recents.map((food) => food.id))
  const extra = filterFoodsByText(customs, text).filter(
    (food) => !seen.has(food.id),
  )
  return [...recents, ...extra]
}
