/** Why a number field was rejected. */
export type NumberError = "invalid_number" | "negative" | "too_large"

/** A blank field is a valid `null`; anything else is a number or the reason it failed. */
export type OptionalNumber =
  | { ok: true; value: number | null }
  | { ok: false; error: NumberError }

/**
 * Reads one optional number field of the custom food form (calories, protein,
 * serving size, ...). Blank means "not known", which is stored as null and is
 * never the same as 0.
 * @param text What the user typed.
 * @param max The largest value the database column holds (inclusive).
 * @returns The number (null for a blank field), or why it was rejected.
 */
export function parseOptionalNumber(text: string, max: number): OptionalNumber {
  const trimmed = text.trim()
  if (trimmed === "") return { ok: true, value: null }

  // A comma is a decimal separator ("1,5"). The pattern is deliberately strict:
  // `Number()` alone would accept "1e3", "Infinity" and "0x10".
  const match = /^(-?)(\d+(?:[.,]\d*)?|[.,]\d+)$/.exec(trimmed)
  if (!match) return { ok: false, error: "invalid_number" }

  const value = Number(match[2].replace(",", "."))
  if (match[1] === "-" && value > 0) return { ok: false, error: "negative" }
  if (value > max) return { ok: false, error: "too_large" }
  return { ok: true, value }
}
