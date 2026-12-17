import { roundTo } from "@lib/food/helpers/round"

/**
 * Scales a per-100 value to an amount and rounds it, like the database view does.
 * @param per100 The value per 100 g/ml. Null or undefined means unknown.
 * @param amount The amount eaten, in the food's own unit.
 * @param decimals How many decimals to keep.
 * @returns The scaled, rounded value, or null if `per100` is unknown.
 */
export function scale(
  per100: number | null | undefined,
  amount: number,
  decimals: number,
): number | null {
  if (per100 == null) return null

  return roundTo((per100 * amount) / 100, decimals)
}
