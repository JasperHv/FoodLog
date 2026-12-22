import type { Food } from "@lib/supabase/api"

/**
 * Tells whether to offer "Edit" for a food. Only custom foods can be edited, and
 * only by the creator or a coach. What can be edited depends on whether the user
 * sees numbers: the form hides the nutrition fields, and an update then leaves
 * the numbers alone. The database (row level security) makes the final call:
 * this just avoids offering a button that would fail.
 * @param params.food The food's source and creator.
 * @param params.userId The signed-in user, or undefined while signed out.
 * @param params.isCoach Whether the user coaches anyone.
 */
export function canEditCustomFood({
  food,
  userId,
  isCoach,
}: {
  food: Pick<Food, "source" | "created_by">
  userId: string | undefined
  isCoach: boolean
}): boolean {
  if (!userId || food.source !== "custom") return false
  return food.created_by === userId || isCoach
}
