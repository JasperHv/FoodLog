import { useSession } from "@lib/auth/SessionProvider"
import {
  addFoodToDiary,
  type AddFoodToDiaryInput,
} from "@lib/food/resolve-food/resolve-food"
import { useRef, useState } from "react"

/** What the caller supplies; the user and the moment come from the hook itself. */
type AddInput = Omit<AddFoodToDiaryInput, "date" | "userId">

/**
 * Adds a food to today's diary as eaten, for the signed-in user. Owns the pending
 * and error state; navigating afterwards is up to the screen.
 * @returns `add` resolves true when the entry was saved, false when it was not
 * (the reason is in `addError`) or when another add is still running.
 */
export function useAddFoodToDiary() {
  const { session } = useSession()
  const userId = session?.user.id

  const [isSaving, setIsSaving] = useState(false)
  const [addError, setAddError] = useState<Error | null>(null)
  // State updates lag a render behind, so a fast double tap would slip through
  // `isSaving`. A ref flips immediately.
  const inFlight = useRef(false)

  const add = async (input: AddInput): Promise<boolean> => {
    if (inFlight.current) return false
    if (!userId) {
      setAddError(new Error("Not signed in"))
      return false
    }

    inFlight.current = true
    setIsSaving(true)
    setAddError(null)
    try {
      await addFoodToDiary({ ...input, date: new Date(), userId })
      return true
    } catch (error) {
      setAddError(error instanceof Error ? error : new Error(String(error)))
      return false
    } finally {
      inFlight.current = false
      setIsSaving(false)
    }
  }

  return { add, isSaving, addError }
}
