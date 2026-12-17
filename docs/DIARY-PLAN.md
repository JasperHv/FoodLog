# Diary list: plan

Replaces the placeholder in `app/(app)/diary/index.tsx` with the real diary list.
No TanStack Query: plain hooks. Design agreed in discussion; decisions below.

## Scope

In this PR: week date bar, entries grouped per meal, day header, add-to-diary
with a date, mark as eaten / planned.

Not in this PR (own PRs later): swipe between days, calendar / month picker,
copy to another day, goals, delete entry (the `log_entries` delete policy already
exists, so no migration), `show_macros` gating, idempotent insert, planned-day totals.

## Status of the repo (when planned)

- Exists: `getEntriesForDay` in `lib/supabase/api/logEntries.ts` (reads
  `log_entries_with_nutrition`, filtered by `user_id` and `entry_date`, ordered by
  `meal_slot` then `created_at`), `DayEntry`, `MEAL_SLOTS`, `getDefaultMealSlot`,
  `toLocalDateString`, `MacroSummary`, `MealSlotInput`.
- Missing: `lib/diary/`, `updateEntryStatus`, a diary hook, the `date` and `mealSlot`
  params in search/details, the real diary screen.
- PR #19 (recents) was not merged, so there is no `useRecentFoods` to copy.

## Decisions

1. **Data layer.** One query per day (`getEntriesForDay`). Day totals, meal kcal,
   meal shares and the "no data" marker are pure helpers in `lib/diary/` over the
   *eaten* entries. `daily_totals` is only for the week overview and coach views;
   coach edits use the same day screen (RLS `is_self_or_coach` already allows it).
   The helper's spec states it must match the `daily_totals` rule: eaten only,
   nulls skipped, missing-data count.
2. **Hook `useDiaryDay(date)`.** Returns `{ entries, status, error, refetch, setEntryStatus }`.
   Silent refetch on focus (spinner only on the first load of a day). A request
   counter drops stale responses (same pattern as `food-search.tsx`).
3. **Checkbox toggle.** Per-entry pending ids in a ref (double taps ignored, a
   state flag drives the pending look). Optimistic update, rollback of that entry
   only on error, a small `toggleError` for the screen. While any toggle is
   pending, fetch responses are ignored; when it drains, one silent refetch.
   Rules: today and past days toggle both ways; future days hide the checkbox.
4. **Add flow.** Optional `date` (default today) and `mealSlot` params go
   diary -> `food-search` -> `food-details` -> `useAddFoodToDiary`. Status comes
   from one tested function `statusForDate`: today and past = `eaten`, future =
   `planned`. `eaten_at`: now for today; left null for past and future days (the
   `sync_eaten_at` trigger fills it in or clears it).
5. **Selected date.** `useState<string>` (`YYYY-MM-DD`) in `DiaryScreen`; the diary
   stays mounted under the search modal, so it survives adding food. "Today" is
   recomputed on focus and on `AppState` "active", no timers. An optional
   `?date=` seed for deep links can come later.
6. **Date math.** Pure string-in/string-out helpers in `lib/date/`, using
   `Date.UTC` and `getUTC*` only (no device timezone or DST effects). Past/today/
   future by string comparison. Helpers: `startOfWeek` (Monday), `addDays`,
   `weekDays`. Local time enters only via `toLocalDateString(new Date())`.
7. **Components** (`components/diary/`): `DateStrip`, `DiaryDayHeader`,
   `MealSection`, `DiaryEntryRow`. Each takes a `showMacros` prop (default true).
   When off: kcal, macros, meal shares and the whole day header (including the
   "some entries have no data" note) are hidden; food name, amount and checkbox
   stay. Helpers still compute everything; only components decide what to show.
   The gating itself (reading `profiles.show_macros`) is a separate PR.
8. **Screen tracking.** `use-track-screen-view.ts` keeps `screen` as the route
   template. If params are added, they go in a separate field from an allowlist
   (`date`, `code`), never all params. Check first whether this is already being
   done elsewhere.

## Display rules

- Show only meals that have entries; order inside a meal by `created_at`.
- Meal header: "Breakfast  412 kcal (21%)" = meal eaten kcal and its share of the
  day's eaten kcal. Per visible meal a "+" button, plus the global "+".
- Day header: eaten kcal plus protein/carbs/fat (reusing `MacroSummary`), no rings
  or progress bar. `entriesMissingData > 0` shows a small "some entries have no
  data" marker (the total is a lower bound).
- Planned entries: faded, empty checkbox. Eaten: solid, ticked.
- Week bar: fixed Monday to Sunday, arrows move a whole week, tap selects a day,
  today is marked.

## Tests (specs next to files in `lib/diary/` and `lib/date/`)

- Grouping by meal slot, ordering inside a meal, only non-empty meals.
- Meal kcal and shares (null kcal, zero day total), day sums, missing-data count.
- `statusForDate` for past, today and future.
- Week helpers: Sunday as last day, year boundary (2026-12-28 to 2027-01-03), leap day.
- Add hook: date and mealSlot passed through, status derived from the date.

## Verification

- `npx expo lint` and `npx tsc --noEmit`, plus the Jest specs.
- Simulator: `npx expo start --ios --localhost` (no `CI=1`). Check: add on a past
  and a future day, toggle on today/past, no checkbox on future, selected day
  survives the search modal, switching days quickly shows no stale data.
