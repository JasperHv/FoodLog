/**
 * Scales a per-100 value to an amount and rounds it, like the database view does.
 * `toPrecision(15)` removes float noise first, so 1.005 rounds up to 1.01.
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

  const factor = 10 ** decimals
  const exact = Number(((per100 * amount) / 100).toPrecision(15))
  return Math.round(Number((exact * factor).toPrecision(15))) / factor
}
