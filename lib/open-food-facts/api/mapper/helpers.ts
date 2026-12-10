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
])

/** A non-negative finite number, or null (the DB columns reject negatives). */
export function toAmount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null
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
