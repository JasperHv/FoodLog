import type { TablesInsert } from "@lib/supabase/database.types"
import type { Product } from "../types/products"
import type { Nutriments } from "../types/shared"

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

// The main nutrients have their own columns, so they must not be copied into
// the `nutrients` JSON as well.
const TIER_1_KEYS = new Set([
  "energy-kcal",
  "proteins",
  "carbohydrates",
  "sugars",
  "fat",
  "saturated-fat",
  "fiber",
  "salt",
])

// `nutriments` also holds things that are not grams-per-100g nutrients.
const NON_NUTRIENT_KEYS = new Set([
  "energy", // kJ
  "energy-kj", // kJ
  "nova-group", // score from 1 to 4
  "alcohol", // % vol
])

/** A non-negative finite number, or null (the DB columns reject negatives). */
function toAmount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null
}

/**
 * Picks the first brand, from either format:
 * "Ferrero, Nutella" (product), or ["xx:ferrero", "xx:nutella"] (search tags,
 * whose language prefix is dropped).
 */
function toBrand(brands: string | string[] | undefined): string | null {
  const first = Array.isArray(brands)
    ? brands[0]?.replace(/^[a-z]{2,3}:/, "")
    : brands?.split(",")[0]
  return first?.trim() || null
}

/**
 * Builds the `nutrients` JSON: every `<name>_100g` number that is not a main
 * nutrient or a non-nutrient, keyed by `<name>` (e.g. {"sodium": 0.0428}).
 */
function toNutrients(nutriments: Nutriments): Record<string, number> {
  const nutrients: Record<string, number> = {}
  for (const [key, value] of Object.entries(nutriments)) {
    if (!key.endsWith("_100g")) continue
    const name = key.slice(0, -"_100g".length)
    const amount = toAmount(value)
    if (amount === null) continue
    if (TIER_1_KEYS.has(name) || NON_NUTRIENT_KEYS.has(name)) continue
    // Estimates and footprints are derived values, not nutrients on the label.
    if (name.endsWith("-estimate-from-ingredients")) continue
    if (name.startsWith("carbon-footprint")) continue
    nutrients[name] = amount
  }
  return nutrients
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
