// Calendar math on `YYYY-MM-DD` strings. Every function takes and returns such a
// string and works in UTC (`Date.UTC` + `getUTC*`), so the device's time zone and
// daylight saving can never shift a day. "Today" is the only local-time input:
// get it from `toLocalDateString(new Date())`.

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Parses `YYYY-MM-DD` to the UTC midnight of that day. */
function toUtcDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

/** Formats a UTC date as `YYYY-MM-DD`. */
function fromUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Moves a date by whole days.
 * @param date A local calendar date, `YYYY-MM-DD`.
 * @param days How many days to add; negative goes back.
 * @returns The new date, `YYYY-MM-DD`.
 */
export function addDays(date: string, days: number): string {
  return fromUtcDate(new Date(toUtcDate(date).getTime() + days * MS_PER_DAY))
}

/**
 * The Monday of the week that contains `date` (weeks run Monday to Sunday).
 * @param date A calendar date, `YYYY-MM-DD`.
 * @returns The Monday on or before `date`, `YYYY-MM-DD`.
 */
export function startOfWeek(date: string): string {
  // getUTCDay(): 0 = Sunday ... 6 = Saturday. Days since Monday: Sunday is 6.
  const daysSinceMonday = (toUtcDate(date).getUTCDay() + 6) % 7
  return addDays(date, -daysSinceMonday)
}

/**
 * The seven days (Monday to Sunday) of the week that contains `date`.
 * @param date A calendar date, `YYYY-MM-DD`.
 * @returns Seven dates in order, Monday first.
 */
export function weekDays(date: string): string[] {
  const monday = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}
