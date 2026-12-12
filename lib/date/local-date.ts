const twoDigits = (n: number) => String(n).padStart(2, "0")

/**
 * Formats a date as yyyy-mm-dd using the device's local time zone
 * (not UTC, unlike `toISOString`).
 * @param date - The moment to format.
 * @returns The local calendar date, e.g. "2026-12-12".
 */
export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
}
