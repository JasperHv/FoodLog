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
  /** Calories of all the meal's entries, planned and eaten, rounded. */
  kcal: number
  /** Whole percent of the day's calories (planned and eaten); null when the day has no calories. */
  share: number | null
  /** True when no entry of the meal is eaten yet, so its numbers are a projection. */
  plannedOnly: boolean
}

/**
 * Groups a day's entries per meal, for display.
 * - Only meals that have entries are returned, in day order (breakfast first).
 * - Inside a meal, entries are ordered by `created_at`, oldest first.
 * - A meal's kcal and share count planned entries too: the day as planned, so
 *   the shares of a day add up to about 100% and show what a planned meal adds.
 *   (The day header, `sumEaten`, still counts eaten entries only.)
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
    dayKcal += entry.kcal ?? 0
  }

  return MEAL_SLOTS.flatMap((slot) => {
    const list = bySlot.get(slot)
    if (!list) return []

    const sorted = [...list].sort(sortByCreatedAt)
    const mealKcal = sorted.reduce((sum, e) => sum + (e.kcal ?? 0), 0)

    return [
      {
        slot,
        entries: sorted,
        kcal: Math.round(mealKcal),
        share: dayKcal > 0 ? Math.round((mealKcal / dayKcal) * 100) : null,
        plannedOnly: sorted.every((e) => e.status !== "eaten"),
      },
    ]
  })
}
