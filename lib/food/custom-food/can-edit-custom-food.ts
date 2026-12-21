import type { Food } from "@lib/supabase/api"

/**
 * Tells whether to offer "Edit" for a food. Only custom foods can be edited, only
 * by someone who sees numbers, and only by the creator or a coach. The database
 * (row level security) makes the final call: this just avoids offering a button
 * that would fail.
 * @param params.food The food's source and creator.
 * @param params.userId The signed-in user, or undefined while signed out.
 * @param params.isCoach Whether the user coaches anyone.
 * @param params.showMacros Whether the user may see numbers.
 */
export function canEditCustomFood({
  food,
  userId,
  isCoach,
  showMacros,
}: {
  food: Pick<Food, "source" | "created_by">
  userId: string | undefined
  isCoach: boolean
  showMacros: boolean
}): boolean {
  if (!userId || !showMacros || food.source !== "custom") return false
  return food.created_by === userId || isCoach
}
