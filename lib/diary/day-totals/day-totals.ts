import { roundTo } from "@lib/food/helpers/round"
import type { EntryStatus } from "@lib/supabase/api/types"

/** What the totals need from a diary entry (a subset of `DayEntry`; the view's columns are all nullable). */
export type TotalsEntry = {
  status: EntryStatus | null
  kcal: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
}

export type DayTotals = {
  kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  /** Eaten entries missing kcal or any of the macros. Above 0 means the totals are a lower bound. */
  entriesMissingData: number
}

/**
 * Adds up the eaten entries of one day. Planned entries never count. Like the
 * `daily_totals` view, null values are skipped. Unlike the view (which flags only
 * missing kcal), an eaten entry missing kcal OR any macro is counted in
 * `entriesMissingData`, because a null macro makes that macro's total too low.
 * Totals are rounded to whole numbers for display, like `scaleNutrition`.
 * @param entries The day's entries.
 * @returns The totals; all 0 when nothing was eaten.
 */
export function sumEaten(entries: readonly TotalsEntry[]): DayTotals {
  let kcal = 0
  let protein = 0
  let carbs = 0
  let fat = 0
  let entriesMissingData = 0

  for (const entry of entries) {
    if (entry.status !== "eaten") continue
    if (
      entry.kcal == null ||
      entry.protein_g == null ||
      entry.carbs_g == null ||
      entry.fat_g == null
    ) {
      entriesMissingData++
    }
    kcal += entry.kcal ?? 0
    protein += entry.protein_g ?? 0
    carbs += entry.carbs_g ?? 0
    fat += entry.fat_g ?? 0
  }

  // The second argument of roundTo is the number of decimals (0 = whole numbers).
  return {
    kcal: roundTo(kcal, 0),
    protein_g: roundTo(protein, 0),
    carbs_g: roundTo(carbs, 0),
    fat_g: roundTo(fat, 0),
    entriesMissingData,
  }
}
