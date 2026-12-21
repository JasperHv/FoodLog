import { roundTo } from "@lib/food/helpers/round"
import type { MealSlot } from "@lib/food/meal-slots/meal-slots"
import { validateAmount } from "@lib/food/portion/portion"
import type { EntryPatch } from "@lib/supabase/api/types"

/** What an entry looks like in the database. */
type StoredEntry = { amount: number; meal_slot: MealSlot }

/** What the user has filled in on the edit screen. */
type EntryDraft = {
  /** In the food's own unit (g or ml), as `toStoredAmount` returns it. */
  amount: number
  mealSlot: MealSlot
}

/**
 * The fields to save when the user presses "Save changes": only what differs
 * from the stored entry. Sending only changed fields keeps an edit from
 * touching anything else (an unchanged amount is not written back).
 *
 * The amount is compared the way the database stores it (2 decimals), so 12.004
 * typed over a stored 12 is not a change.
 * @param original The entry as stored.
 * @param draft The amount and meal slot on the edit screen.
 * @returns The changed fields, or null when there is nothing to save: no
 *   difference, or an amount the database would not accept (the button is
 *   disabled for it, so it is not sent).
 */
export function buildEntryPatch(
  original: StoredEntry,
  draft: EntryDraft,
): EntryPatch | null {
  const amount = validateAmount(draft.amount)
  if (!amount.valid) return null

  const patch: EntryPatch = {}
  if (amount.amount !== roundTo(original.amount, 2)) {
    patch.amount = amount.amount
  }
  if (draft.mealSlot !== original.meal_slot) {
    patch.meal_slot = draft.mealSlot
  }
  return Object.keys(patch).length > 0 ? patch : null
}
