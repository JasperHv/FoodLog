/**
 * Rounds half up to a number of decimals.
 * `toPrecision(15)` removes float noise first, so 1.005 rounds up to 1.01.
 * @param value The number to round.
 * @param decimals How many decimals to keep.
 * @returns The rounded number.
 */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(Number((value * factor).toPrecision(15))) / factor
}
