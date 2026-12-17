import {
  parseDateParam,
  parseMealSlotParam,
} from "@lib/diary/route-params/route-params"

/**
 * Route params that may be sent with a screen view. Everything else is dropped:
 * auth deep links can carry tokens in their params, and params can hold user data.
 * Each entry also checks the value's shape, so even an allowed key cannot carry
 * something unexpected.
 */
const TRACKED_PARAMS = {
  /** A diary day: a real calendar date, `YYYY-MM-DD`. */
  date: (value: string) => parseDateParam(value) !== undefined,
  /** The meal a food is added to, one of the meal slots. */
  mealSlot: (value: string) => parseMealSlotParam(value) !== undefined,
  /** A product barcode. Not user data. */
  code: (value: string) => /^\d{4,14}$/.test(value),
} as const satisfies Record<string, (value: string) => boolean>

export type TrackedParams = Partial<Record<keyof typeof TRACKED_PARAMS, string>>

/**
 * Keeps only the allowlisted params with a valid shape.
 * @param params The raw route params (a value can be a string, an array or undefined).
 * @returns A new object with the allowed params only; empty if none qualify.
 */
export function pickTrackedParams(
  params: Record<string, string | string[] | undefined>,
): TrackedParams {
  const picked: TrackedParams = {}
  for (const key of Object.keys(TRACKED_PARAMS) as (keyof TrackedParams)[]) {
    const value = params[key]
    if (typeof value === "string" && TRACKED_PARAMS[key](value)) {
      picked[key] = value
    }
  }
  return picked
}
