import type { EntryStatus } from "@lib/supabase/api/types"

/**
 * The status a new entry gets on a day: today and the past are `eaten`, the
 * future is `planned`. The one place this rule lives.
 * @param date The diary day, `YYYY-MM-DD`.
 * @param today The device's local date, `YYYY-MM-DD` (`toLocalDateString(new Date())`).
 * @returns `planned` if `date` is after `today`, otherwise `eaten`.
 */
export function statusForDate(date: string, today: string): EntryStatus {
  // ISO dates sort the same as strings and as dates, so no Date is needed.
  return date > today ? "planned" : "eaten"
}

/**
 * Whether the eaten/planned checkbox is shown on a day. The future is always
 * planned, so it has no checkbox; today and the past toggle both ways.
 * @param date The diary day, `YYYY-MM-DD`.
 * @param today The device's local date, `YYYY-MM-DD`.
 */
export function canToggleStatus(date: string, today: string): boolean {
  return date <= today
}
