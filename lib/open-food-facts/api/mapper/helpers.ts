import type { Nutriments } from "../types/shared"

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
  "ph", // unitless
])

// Largest values the `foods` columns hold: numeric(7,2) and numeric(7,3).
export const MAX_PER_100 = 99_999.99
export const MAX_SALT_PER_100 = 9_999.999
export const MAX_SERVING = 99_999.99

/**
 * A finite number between 0 and `max`, or null. The DB columns reject
 * negatives and values that do not fit, and one bad value fails the whole row.
 */
export function toAmount(value: unknown, max = Infinity): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= max
    ? value
    : null
}

/**
 * A serving size at the precision of `foods.serving_amount` (2 decimals).
 * Null when it rounds to 0, because the column requires > 0.
 */
export function toServingAmount(value: unknown): number | null {
  const amount = toAmount(value)
  if (amount === null) return null
  const rounded = Math.round(amount * 100) / 100
  return rounded > 0 && rounded <= MAX_SERVING ? rounded : null
}

/**
 * Picks the first brand, from either format:
 * "Ferrero, Nutella" (product), or ["xx:ferrero", "xx:nutella"] (search tags,
 * whose language prefix is dropped).
 */
export function toBrand(brands: string | string[] | undefined): string | null {
  const first = Array.isArray(brands)
    ? brands[0]?.replace(/^[a-z]{2,3}:/, "")
    : brands?.split(",")[0]
  return first?.trim() || null
}

/**
 * Builds the `nutrients` JSON: every `<name>_100g` number that is not a main
 * nutrient or a non-nutrient, keyed by `<name>` (e.g. {"sodium": 0.0428}).
 */
export function toNutrients(nutriments: Nutriments): Record<string, number> {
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
