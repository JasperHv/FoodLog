/**
 * The day the diary shows after the calendar date may have changed. A user who
 * was on "today" follows it to the new today; a user who picked another day
 * stays on it.
 * @param selectedDate The shown day, `YYYY-MM-DD`.
 * @param previousToday What "today" was when it was last checked, `YYYY-MM-DD`.
 * @param currentToday What "today" is now, `YYYY-MM-DD`.
 * @returns `currentToday` if `selectedDate` was the old today, else `selectedDate`.
 */
export function resolveSelectedDate({
  selectedDate,
  previousToday,
  currentToday,
}: {
  selectedDate: string
  previousToday: string
  currentToday: string
}): string {
  return selectedDate === previousToday ? currentToday : selectedDate
}
