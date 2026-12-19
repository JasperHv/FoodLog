# Diary list: plan

Decisions, implementation plan, tests and verification for the diary list
(`app/(app)/diary/index.tsx`). No TanStack Query: plain hooks.

## Scope

In this PR: week date bar, entries grouped per meal, day header, add-to-diary
with a date, mark as eaten / planned.

Not in this PR (own PRs later): swipe between days, calendar / month picker,
copy to another day, goals, delete entry (the `log_entries` delete policy already
exists, so no migration), `show_macros` gating, coach view, idempotent insert, planned-day totals.

## Decisions

1. **Data layer.** One query per day (`getEntriesForDay`). Day totals, meal kcal
   and shares (planned included) and the "no data" marker are pure helpers in `lib/diary/` over the
   *eaten* entries. `daily_totals` is only for the week overview and coach views;
   the coach reads the same day screen read-only (no "+", no ticking, per `docs/PLAN.md`); that screen is a later PR and will pass the athlete's id to the hook instead of `session.user.id`.
   The helper follows the `daily_totals` rule (eaten only, nulls skipped), except
   that "missing data" is broader: an eaten entry missing kcal or any macro counts
   (the view flags only missing kcal), because a null macro makes that total too low.
2. **Hook `useLogEntriesForDay(date)`.** One hook for the data and the toggle: returns `{ entries, isLoading, error, refetch, toggleEntry, pendingIds, toggleError }`. What changes when is decided by the pure `logEntriesReducer` (`lib/diary/log-entries-state`).
   Silent refetch on focus (spinner only on the first load of a day). A request
   counter drops stale responses (same pattern as `food-search.tsx`).
3. **Checkbox toggle** (`toggleEntry` of the same hook). Per-entry pending ids (a ref
   ignores double taps, the reducer's `pendingIds` drives the pending look). Optimistic update, rollback of that entry
   only on error, a small `toggleError` for the screen. While any toggle is
   pending, fetch responses are ignored; when it drains, one silent refetch.
   Rules: today and past days toggle both ways; future days hide the checkbox.
4. **Add flow.** Optional `date` (default today) and `mealSlot` params go
   diary -> `food-search` -> `food-details` -> `useAddFoodToDiary`. Status comes
   from one tested function `statusForDate`: today and past = `eaten`, future =
   `planned`. `eaten_at`: now for today; left null for past and future days (the
   `sync_eaten_at` trigger fills it in or clears it).
5. **Selected date.** `useSelectedDate` (`lib/hooks/`) holds `today` and the
   selected day (`YYYY-MM-DD`) in `DiaryScreen`; the diary stays mounted under the
   search modal, so it survives adding food. "Today" is recomputed on focus and on
   `AppState` "active", no timers (so not at midnight while the app stays open).
   If the date changed and the user was on the old today, they move to the new
   today; a day they picked themselves stays (`resolveSelectedDate` in
   `lib/diary/selected-date`, pure, tested). The hook takes a clock for tests.
   An optional `?date=` seed for deep links can come later.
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
- Meal header: "Breakfast  412 kcal (21%)" = the meal's kcal and its share of the
  day's kcal, planned entries included (the day as planned, so you see what a
  planned meal adds). A meal with no eaten entry is faded. The day header stays
  eaten-only. Per visible meal a "+" button, plus the global "+".
- Day header: eaten kcal plus protein/carbs/fat (reusing `MacroSummary`), no rings
  or progress bar. `entriesMissingData > 0` shows a small "some entries have no
  data" marker (the total is a lower bound).
- Planned entries: faded, empty checkbox. Eaten: solid, ticked.
- Week bar: fixed Monday to Sunday, arrows move a whole week, tap selects a day,
  today is marked.

## Implementation plan

Build in this order; each step has its specs next to the files (per-topic
subfolders, like `lib/food/*`).

1. **Date helpers** (`lib/date/`): `startOfWeek`, `addDays`, `weekDays`, string-in/string-out, UTC arithmetic.
2. **Diary helpers** (`lib/diary/`): `statusForDate`, `groupByMeal` (entries, meal kcal, share), `sumEaten` (kcal, protein, carbs, fat, `entriesMissingData`).
3. **API** (`lib/supabase/api/logEntries.ts`): `updateEntryStatus(id, status)`; `getEntriesForDay` is reused as is.
4. **Add flow, data side:** `addFoodToDiary` takes the date, derives status with `statusForDate`, sets `eaten_at` only for today; `useAddFoodToDiary` takes the date.
5. **Add flow, params:** optional `date` and `mealSlot` from diary to `food-search` to `food-details` to `FoodDetailsContent` (meal slot defaults to `getDefaultMealSlot` when absent).
6. **Reducer and hook:** the pure `logEntriesReducer` (`lib/diary/log-entries-state`, with `setEntryStatusInList`), then `useLogEntriesForDay` (`lib/hooks/`): fetch, request counter, silent refetch on focus, `toggleEntry` with per-entry pending ids and rollback.
7. **Components** (`components/diary/`): `DateStrip`, `DiaryDayHeader`, `MealSection`, `DiaryEntryRow`, each with `showMacros`.
8. **Screen** (`app/(app)/diary/index.tsx`): selected date from `useSelectedDate` (`today` recomputed on focus and foreground), global "+" and per-meal "+", loading / error / empty states.
9. **Strings:** add the new texts to the existing i18n files.

## Tests (specs next to files in `lib/diary/` and `lib/date/`)

- Grouping by meal slot, ordering inside a meal, only non-empty meals.
- Meal kcal and shares (null kcal, zero day total), day sums, missing-data count.
- `statusForDate` for past, today and future.
- Week helpers: Sunday as last day, year boundary (2026-12-28 to 2027-01-03), leap day.
- Add hook: date and mealSlot passed through, status derived from the date.
- `logEntriesReducer`: fetched entries ignored while a save runs, rollback of one entry, other day untouched.
- `useLogEntriesForDay`: stale response dropped on day switch, double tap ignored, rollback on error, fetch ignored while a toggle is pending.

## Verification

- `npx expo lint`, `npx tsc --noEmit` and `npx jest`.
- Simulator: `npx expo start --ios --localhost` (no `CI=1`). Check: add on a past
  and a future day, toggle on today and past days, no checkbox on future days,
  selected day survives the search modal, switching days quickly shows no stale data.
