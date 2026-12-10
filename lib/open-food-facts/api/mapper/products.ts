import type { Product } from "../types/products"
import { toFoodRow, type FoodRowInput } from "./shared"

/**
 * Maps an Open Food Facts product to a `foods` row.
 * @param product The product from `getProduct`.
 * @returns The row to insert (without `created_by`), or null if the product has no name.
 */
export function productToFood(product: Product): FoodRowInput | null {
  return toFoodRow(product)
}
