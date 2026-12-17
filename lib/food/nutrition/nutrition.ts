import type { TablesInsert } from "@lib/supabase/database.types"
import { scale } from "@lib/food/nutrition/helpers/scale"

/** The per-100 g/ml columns of a food that get scaled to a portion. */
export type FoodPer100 = Pick<
  TablesInsert<"foods">,
  | "kcal_per_100"
  | "protein_per_100"
  | "carbs_per_100"
  | "sugars_per_100"
  | "fat_per_100"
  | "saturated_fat_per_100"
  | "fiber_per_100"
  | "salt_per_100"
>

/** Nutrition of one portion. Same names as `log_entries_with_nutrition`. A missing value is null. */
export type PortionNutrition = {
  kcal: number | null
  protein_g: number | null
  carbs_g: number | null
  sugars_g: number | null
  fat_g: number | null
  saturated_fat_g: number | null
  fiber_g: number | null
  salt_g: number | null
}

/**
 * Scales a food's per-100 values to the amount eaten.
 * Example: 539 kcal per 100 g and 50 g gives 269.5 kcal.
 * Calories, protein, carbs and fat are rounded to whole numbers (for display).
 * The other values keep the database view's precision: 2 decimals, salt 3.
 * The view itself is not rounded this way, so round its kcal and macros when showing them.
 * @param food The food's per-100 g/ml values.
 * @param amount The amount eaten, in the food's own unit (g or ml).
 * @returns The nutrition of that amount. A missing value stays null, never 0.
 */
export function scaleNutrition(
  food: FoodPer100,
  amount: number,
): PortionNutrition {
  return {
    kcal: scale(food.kcal_per_100, amount, 0),
    protein_g: scale(food.protein_per_100, amount, 0),
    carbs_g: scale(food.carbs_per_100, amount, 0),
    sugars_g: scale(food.sugars_per_100, amount, 2),
    fat_g: scale(food.fat_per_100, amount, 0),
    saturated_fat_g: scale(food.saturated_fat_per_100, amount, 2),
    fiber_g: scale(food.fiber_per_100, amount, 2),
    salt_g: scale(food.salt_per_100, amount, 3),
  }
}
