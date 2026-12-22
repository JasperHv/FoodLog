import type { CustomFoodRow } from "@lib/food/custom-food/parse-custom-food-form"
import { updateCustomFood, type Food } from "@lib/supabase/api"
import { useRef, useState } from "react"

/**
 * Saves changes to a custom food. Owns the pending and error state; navigating
 * afterwards is up to the screen.
 * @returns `updateFood` resolves with the updated food, or null when it was not
 * saved (the reason is in `updateError`) or when another save is still running.
 */
export function useUpdateCustomFood() {
  const [isSaving, setIsSaving] = useState(false)
  const [updateError, setUpdateError] = useState<Error | null>(null)
  // State updates lag a render behind, so a fast double tap would slip through.
  const inFlight = useRef(false)

  const updateFood = async (
    id: string,
    row: CustomFoodRow,
  ): Promise<Food | null> => {
    if (inFlight.current) return null

    inFlight.current = true
    setIsSaving(true)
    setUpdateError(null)
    try {
      return await updateCustomFood(id, row)
    } catch (error) {
      setUpdateError(error instanceof Error ? error : new Error(String(error)))
      return null
    } finally {
      inFlight.current = false
      setIsSaving(false)
    }
  }

  return { updateFood, isSaving, updateError }
}
