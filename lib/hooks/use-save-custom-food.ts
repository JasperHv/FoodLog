import { useSession } from "@lib/auth/SessionProvider"
import type { CustomFoodRow } from "@lib/food/custom-food/parse-custom-food-form"
import { createCustomFood, type Food } from "@lib/supabase/api"
import { useRef, useState } from "react"

/**
 * Creates a custom food for the signed-in user. Owns the pending and error
 * state; navigating afterwards is up to the screen.
 * @returns `saveCustomFood` resolves with the new food, or null when it was not saved (the
 * reason is in `saveError`) or when another save is still running.
 */
export function useSaveCustomFood() {
  const { session } = useSession()
  const userId = session?.user.id

  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<Error | null>(null)
  // State updates lag a render behind, so a fast double tap would slip through
  // `isSaving` and create the food twice. A ref flips immediately.
  const inFlight = useRef(false)

  const saveCustomFood = async (row: CustomFoodRow): Promise<Food | null> => {
    if (inFlight.current) return null
    if (!userId) {
      setSaveError(new Error("Not signed in"))
      return null
    }

    inFlight.current = true
    setIsSaving(true)
    setSaveError(null)
    try {
      return await createCustomFood(row, userId)
    } catch (error) {
      setSaveError(error instanceof Error ? error : new Error(String(error)))
      return null
    } finally {
      inFlight.current = false
      setIsSaving(false)
    }
  }

  return { saveCustomFood, isSaving, saveError }
}
