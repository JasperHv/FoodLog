import { normalize } from "@lib/food/recent-foods/helpers/filter-foods-by-text"

type Named = { id: string; name: string; brand?: string | null }

/**
 * Finds a food that has the same name and brand as the one being created. Case,
 * accents and extra spaces are ignored ("Crème  fraîche" equals "creme fraiche").
 * @param foods The foods to look through (the custom foods that are loaded).
 * @param candidate The name and brand typed in the form.
 * @param excludeId A food to skip: the one being edited, so it is not its own duplicate.
 * @returns The first food with the same name and brand, or undefined.
 */
export function findDuplicate<T extends Named>(
  foods: T[],
  candidate: { name: string; brand?: string | null },
  excludeId?: string,
): T | undefined {
  const name = normalize(candidate.name)
  if (!name) return undefined
  const brand = normalize(candidate.brand ?? "")

  return foods.find(
    (food) =>
      food.id !== excludeId &&
      normalize(food.name) === name &&
      normalize(food.brand ?? "") === brand,
  )
}
