import type { Product } from "../types/products"
import { toFoodRow, type FoodRowInput } from "./shared"

/** Open Food Facts lists brands as "Ferrero, Nutella"; we keep the first one. */
function firstBrand(brands: string | undefined): string | null {
  return brands?.split(",")[0]?.trim() || null
}

/**
 * Maps an Open Food Facts product to a `foods` row.
 * @param product The product from `getProduct`.
 * @returns The row to insert (without `created_by`), or null if the product has no name.
 */
export function productToFood(product: Product): FoodRowInput | null {
  return toFoodRow(product, firstBrand(product.brands))
}
