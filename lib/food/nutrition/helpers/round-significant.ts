import { roundTo } from "@lib/food/helpers/round"

/**
 * Rounds a nutrient amount to 3 significant digits, but never to more than 0
 * decimals from 100 up. Used for micronutrients, whose size varies a lot
 * (0.00234 mg next to 1234 mg), so a fixed number of decimals does not work.
 * Examples: 0.00234 -> 0.00234, 12.345 -> 12.3, 123.4 -> 123, 1234 -> 1234, 0 -> 0.
 * A value above 0 must never round to 0.
 * @param value A finite number, 0 or more.
 * @returns The rounded number.
 */
export function roundSignificant(value: number): number {
  // log10(0) is -Infinity, and 0 has no magnitude to keep digits of.
  if (value === 0) return 0

  // 12.3 has exponent 1, so 3 significant digits need 2 - 1 = 1 decimal.
  const exponent = Math.floor(Math.log10(value))
  const decimals = Math.max(0, 2 - exponent)

  return roundTo(value, decimals)
}
