import type { Nutriments } from "./shared"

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

export type ProductHealthResponse = {
  /** "pass" when the product API and what it depends on are up. */
  status: string
}
