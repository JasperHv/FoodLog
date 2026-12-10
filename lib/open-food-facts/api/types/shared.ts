/**
 * Per-100g nutrient values. Every key is optional because Open Food Facts is
 * crowd-sourced: any of them can be missing for a given product.
 * Energy is kcal, everything else is grams.
 */
export type Nutriments = {
  "energy-kcal_100g"?: number
  fat_100g?: number
  "saturated-fat_100g"?: number
  carbohydrates_100g?: number
  sugars_100g?: number
  fiber_100g?: number
  proteins_100g?: number
  salt_100g?: number
  // Every other nutrient (and some non-nutrients) comes back under its own key too.
  [key: string]: number | string | undefined
}
