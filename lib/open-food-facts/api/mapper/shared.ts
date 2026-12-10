import type { TablesInsert } from "@lib/supabase/database.types"
import type { Product } from "../types/products"
import { toAmount, toBrand, toNutrients } from "./helpers"

/** A `foods` row ready to insert, except for `created_by`, which the caller knows. */
export type FoodRowInput = Omit<TablesInsert<"foods">, "created_by">

/** The fields a product and a search hit have in common, and the mappers need. */
export type FoodSource = Pick<
  Product,
  | "code"
  | "product_name"
  | "serving_size"
  | "serving_quantity"
  | "product_quantity_unit"
  | "serving_quantity_unit"
  | "nutriments"
> & {
  // A product sends a string, a search hit sends an array of tags.
  brands?: string | string[]
}

/**
 * Builds a `foods` row from the fields a product and a search hit share.
 * Returns null when there is no name, because `foods.name` is required.
 */
export function toFoodRow(source: FoodSource): FoodRowInput | null {
  const name = source.product_name?.trim()
  if (!name) return null

  const nutriments = source.nutriments ?? {}
  const servingAmount = toAmount(Number(source.serving_quantity))

  return {
    source: "off",
    // Metric units only: Open Food Facts is g or ml, and ml means a drink.
    unit:
      (source.product_quantity_unit ?? source.serving_quantity_unit) === "ml"
        ? "ml"
        : "g",
    // Use the code from the response: the API normalizes the scanned one.
    barcode: source.code,
    name,
    brand: toBrand(source.brands),

    kcal_per_100: toAmount(nutriments["energy-kcal_100g"]),
    protein_per_100: toAmount(nutriments.proteins_100g),
    carbs_per_100: toAmount(nutriments.carbohydrates_100g),
    sugars_per_100: toAmount(nutriments.sugars_100g),
    fat_per_100: toAmount(nutriments.fat_100g),
    saturated_fat_per_100: toAmount(nutriments["saturated-fat_100g"]),
    fiber_per_100: toAmount(nutriments.fiber_100g),
    salt_per_100: toAmount(nutriments.salt_100g),

    nutrients: toNutrients(nutriments),

    // The DB requires serving_amount > 0, so 0 (or NaN) becomes null.
    serving_amount: servingAmount || null,
    serving_label: source.serving_size?.trim() || null,
  }
}
