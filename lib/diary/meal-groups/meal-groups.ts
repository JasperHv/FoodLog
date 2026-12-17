import { MEAL_SLOTS, type MealSlot } from "@lib/food/meal-slots/meal-slots"
import type { EntryStatus } from "@lib/supabase/api/types"
import { sortByCreatedAt } from "./helpers/sort-by-created-at"

/** What grouping needs from a diary entry (a subset of `DayEntry`; the view's columns are all nullable). */
export type GroupableEntry = {
  meal_slot: MealSlot | null
  status: EntryStatus | null
  kcal: number | null
  created_at: string | null
}

export type MealGroup<T extends GroupableEntry> = {
  slot: MealSlot
  /** Planned and eaten entries, oldest first. */
  entries: T[]
  /** Calories of the eaten entries only, rounded (the day total counts eaten only too). */
  kcal: number
  /** Whole percent of the day's eaten calories; null when nothing was eaten that day. */
  share: number | null
}

/**
 * Groups a day's entries per meal, for display.
 * - Only meals that have entries are returned, in day order (breakfast first).
 * - Inside a meal, entries are ordered by `created_at`, oldest first.
 * - A meal's kcal and share count eaten entries only, the same set as the day
 *   total, so the shares of a day add up to about 100%.
 * @param entries One day's entries, in any order.
 * @returns One group per non-empty meal. Entries without a meal slot are left out.
 */
export function groupByMeal<T extends GroupableEntry>(
  entries: readonly T[],
): MealGroup<T>[] {
  const bySlot = new Map<MealSlot, T[]>()
  let dayKcal = 0

  for (const entry of entries) {
    if (!entry.meal_slot) continue
    const list = bySlot.get(entry.meal_slot) ?? []
    list.push(entry)
    bySlot.set(entry.meal_slot, list)
    if (entry.status === "eaten") dayKcal += entry.kcal ?? 0
  }

  return MEAL_SLOTS.flatMap((slot) => {
    const list = bySlot.get(slot)
    if (!list) return []

    const sorted = [...list].sort(sortByCreatedAt)
    const mealKcal = sorted.reduce(
      (sum, e) => (e.status === "eaten" ? sum + (e.kcal ?? 0) : sum),
      0,
    )

    return [
      {
        slot,
        entries: sorted,
        kcal: Math.round(mealKcal),
        share: dayKcal > 0 ? Math.round((mealKcal / dayKcal) * 100) : null,
      },
    ]
  })
}
