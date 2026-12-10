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

export type Product = {
  code: string
  product_name?: string
  brands?: string
  quantity?: string
  serving_size?: string
  // The docs say string, the live API currently sends a number: convert with Number() either way.
  serving_quantity?: number | string
  product_quantity_unit?: string
  serving_quantity_unit?: string
  image_front_url?: string
  nutriscore_grade?: string
  nova_group?: number
  allergens_tags?: string[]
  nutriments?: Nutriments
}

// Asking for specific fields keeps the payload small: a full product
// (with all its estimated nutriments) is far more than the app needs.
export const PRODUCT_FIELDS: (keyof Product)[] = [
  "code",
  "product_name",
  "brands",
  "quantity",
  "serving_size",
  "serving_quantity",
  "product_quantity_unit",
  "serving_quantity_unit",
  "image_front_url",
  "nutriscore_grade",
  "nova_group",
  "allergens_tags",
  "nutriments",
]

export type GetProductResponse = {
  product?: Product
  errors?: { message?: { id?: string } }[]
}
