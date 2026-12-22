import { notifyEntryChanged } from "@lib/diary/entry-changes/entry-changes"
import { buildEntryPatch } from "@lib/diary/entry-edit/entry-edit"
import { updateLogEntry, type EditableEntryFields } from "@lib/supabase/api"
import { EntryNotFoundError } from "@lib/supabase/errors"
import { useEffect, useRef, useState } from "react"

/** Why a save did not go through: the entry is gone (or not editable), or the request failed. */
export type UpdateEntryError = "notFound" | "failed"

/** How long the `failed` error stays before it clears itself. */
export const ERROR_VISIBLE_MS = 5000

/**
 * Saves the user's changes to one diary entry (amount and/or meal slot). Works
 * out what changed (`buildEntryPatch`) and sends only that. Owns the pending and
 * error state; closing the screen afterwards is up to the caller, like
 * `useAddFoodToDiary`.
 * @param id The ID of the entry.
 * @param stored The entry as it was loaded.
 * @param draft What is on the edit screen now.
 * @returns `canSave` is false when nothing changed or the amount is invalid.
 * `save` resolves true when the entry was updated, false when it was not (the
 * reason is in `saveError`), when there is nothing to save, or when another
 * save is still running. A `failed` error clears itself after
 * `ERROR_VISIBLE_MS`; `notFound` stays, because trying again cannot work.
 */
export function useUpdateEntry(
  id: string,
  stored: EditableEntryFields,
  draft: EditableEntryFields,
) {
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<UpdateEntryError | null>(null)
  // State updates lag a render behind, so a fast double tap would slip through
  // `isSaving`. A ref flips immediately.
  const inFlight = useRef(false)

  useEffect(() => {
    if (saveError !== "failed") return
    const timer = setTimeout(() => setSaveError(null), ERROR_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [saveError])

  const patch = buildEntryPatch(stored, draft)

  const save = async (): Promise<boolean> => {
    if (!patch || inFlight.current) return false
    inFlight.current = true
    setIsSaving(true)
    setSaveError(null)
    try {
      await updateLogEntry(id, patch)
      // Even if this screen is gone: the diary may have loaded the old values.
      notifyEntryChanged()
      return true
    } catch (error) {
      setSaveError(error instanceof EntryNotFoundError ? "notFound" : "failed")
      return false
    } finally {
      inFlight.current = false
      setIsSaving(false)
    }
  }

  return { canSave: patch !== null, save, isSaving, saveError }
}
