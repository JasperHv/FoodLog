import type { Food } from "@lib/supabase/api"

/** The unit a nutrient is shown in. The database always stores grams per 100. */
export type NutrientUnit = "g" | "mg" | "µg"

/** How many grams one display unit is. */
export const GRAMS_PER_UNIT: Record<NutrientUnit, number> = {
  g: 1,
  mg: 1e-3,
  µg: 1e-6,
}

export type NutrientDef = {
  /** Used for the translation key and as React key. */
  id: string
  unit: NutrientUnit
} & (
  | { column: keyof FoodColumns }
  /** Keys in the `nutrients` JSON (Open Food Facts names), first one present wins. */
  | { keys: string[] }
)

export type FoodColumns = Pick<
  Food,
  "sugars_per_100" | "saturated_fat_per_100" | "fiber_per_100" | "salt_per_100"
>

/** The food fields this module reads. */
export type FoodNutrients = Partial<FoodColumns> & {
  nutrients?: Food["nutrients"] | null
}

/** One line of the nutrition block. `value` is null when the food has no data. */
export type NutrientRow = {
  id: string
  unit: NutrientUnit
  value: number | null
}

/** The fixed list, in display order. */
export const NUTRIENT_DEFS: NutrientDef[] = [
  { id: "sugars", column: "sugars_per_100", unit: "g" },
  { id: "saturatedFat", column: "saturated_fat_per_100", unit: "g" },
  { id: "fiber", column: "fiber_per_100", unit: "g" },
  { id: "salt", column: "salt_per_100", unit: "g" },
  { id: "sodium", keys: ["sodium"], unit: "mg" },
  { id: "cholesterol", keys: ["cholesterol"], unit: "mg" },
  { id: "calcium", keys: ["calcium"], unit: "mg" },
  { id: "iron", keys: ["iron"], unit: "mg" },
  { id: "magnesium", keys: ["magnesium"], unit: "mg" },
  { id: "phosphorus", keys: ["phosphorus"], unit: "mg" },
  { id: "potassium", keys: ["potassium"], unit: "mg" },
  { id: "zinc", keys: ["zinc"], unit: "mg" },
  { id: "copper", keys: ["copper"], unit: "mg" },
  { id: "selenium", keys: ["selenium"], unit: "µg" },
  { id: "vitaminA", keys: ["vitamin-a"], unit: "µg" },
  { id: "vitaminD", keys: ["vitamin-d"], unit: "µg" },
  { id: "vitaminE", keys: ["vitamin-e"], unit: "mg" },
  { id: "vitaminC", keys: ["vitamin-c"], unit: "mg" },
  { id: "vitaminB1", keys: ["vitamin-b1"], unit: "mg" },
  { id: "vitaminB2", keys: ["vitamin-b2"], unit: "mg" },
  { id: "vitaminB6", keys: ["vitamin-b6"], unit: "mg" },
  { id: "vitaminB12", keys: ["vitamin-b12"], unit: "µg" },
  // Open Food Facts has two folate keys: folic acid and total folates.
  { id: "folate", keys: ["vitamin-b9", "folates"], unit: "µg" },
]
