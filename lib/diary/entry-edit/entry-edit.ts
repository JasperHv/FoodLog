import { roundTo } from "@lib/food/helpers/round"
import { validateAmount } from "@lib/food/portion/portion"
import type { EditableEntryFields, EntryPatch } from "@lib/supabase/api/types"

/**
 * The fields to save when the user presses "Save changes": only what differs
 * from the stored entry. Sending only changed fields keeps an edit from
 * touching anything else (an unchanged amount is not written back).
 *
 * The amount is compared the way the database stores it (2 decimals), so 12.004
 * typed over a stored 12 is not a change.
 * @param stored The entry as stored.
 * @param draft The amount (in the food's own unit, g or ml, as `toStoredAmount`
 *   returns it) and meal slot on the edit screen.
 * @returns The changed fields, or null when there is nothing to save: no
 *   difference, or an amount the database would not accept (the button is
 *   disabled for it, so it is not sent).
 */
export function buildEntryPatch(
  stored: EditableEntryFields,
  draft: EditableEntryFields,
): EntryPatch | null {
  const amount = validateAmount(draft.amount)
  if (!amount.valid) return null

  const patch: EntryPatch = {}
  if (amount.amount !== roundTo(stored.amount, 2)) {
    patch.amount = amount.amount
  }
  if (draft.meal_slot !== stored.meal_slot) {
    patch.meal_slot = draft.meal_slot
  }
  return Object.keys(patch).length > 0 ? patch : null
}
