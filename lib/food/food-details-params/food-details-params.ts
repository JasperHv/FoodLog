/** A route param as expo-router gives it: a string, a list (repeated key) or missing. */
type Param = string | string[] | undefined

/**
 * Which food the details screen shows: a food in our own table (by its id, the
 * only way to point at a custom food) or a product (by its code, the barcode).
 */
export type FoodReference = { kind: "id" | "code"; value: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Reads which food the details route points at. A URL can carry anything, so a
 * `foodId` has to be a real UUID: otherwise Postgres would reject the query and
 * the screen would show a retry button for a link that can never work.
 * @param params.foodId The ID of a food in our `foods` table (a custom food has no barcode).
 * @param params.code A product code (barcode).
 * @returns The food reference. `foodId` wins over `code`. A `foodId` that is
 *   present but not a UUID gives undefined (not found), it never falls back to `code`.
 *   Undefined too when neither param is usable.
 */
export function parseFoodReference({
  foodId,
  code,
}: {
  foodId?: Param
  code?: Param
}): FoodReference | undefined {
  if (foodId !== undefined) {
    return typeof foodId === "string" && UUID.test(foodId)
      ? { kind: "id", value: foodId }
      : undefined
  }
  return typeof code === "string" && code !== ""
    ? { kind: "code", value: code }
    : undefined
}

/**
 * The route params that open a food on the details screen.
 * A food with a barcode opens by it, as before: the screen then finds our saved
 * copy first and falls back to Open Food Facts. A food without one (a custom food)
 * opens by its id.
 * @param food The food that was pressed.
 * @returns The params, or undefined when the food has neither a barcode nor an id
 *   (nothing to open).
 */
export function toFoodDetailsParams(food: {
  id?: string | null
  barcode?: string | null
}): { code: string } | { foodId: string } | undefined {
  if (food.barcode) return { code: food.barcode }
  if (food.id) return { foodId: food.id }
  return undefined
}
