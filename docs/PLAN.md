# FoodLog: project plan

A private iOS food-logging app for two people. She logs what she eats and sees
only her food list. You are her coach: you see the nutrition numbers, and can
also plan meals for her. Stack: Expo / React Native, Supabase (Postgres + auth),
Open Food Facts as the food database.

## Decisions so far

| Topic            | Decision                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Platform / users | iOS only, two users (her and you)                                                                                                        |
| Logging          | Search and barcode scan                                                                                                                  |
| Food database    | Open Food Facts; a product is copied into our own `foods` table the first time it is logged or planned                                   |
| Accounts         | Two accounts. `profiles.coach_id` on her row points at you. No roles table, no role column                                               |
| Her view         | Food list only. Numbers shown only if her `show_macros` flag is on (off by default)                                                      |
| Your view        | Daily totals, macros per day, macros per logged item, micronutrients (partial)                                                           |
| Planning         | Planned and eaten food live in one table (`log_entries.status`). Both of you can plan. Marking eaten = changing status                   |
| Meal slots       | breakfast, snack after breakfast, lunch, snack after lunch, dinner, snack after dinner; plus a timeline per day                          |
| Amounts          | Stored in the food's own unit (`g` for solids, `ml` for drinks). Servings are a UI multiplier (`serving_amount`, default 100 if unknown) |
| Nutrition math   | Calculated live (value per 100 x amount / 100). Nothing is frozen, so editing an entry or filling in a food updates everything           |
| Macro hiding     | UI-only. The database does not hide columns from her (decided, acceptable for two people)                                                |
| Missing foods    | Custom foods and name-only placeholders (a custom food with no nutrition); you can fill them in later                                    |
| Food deletion    | The app cannot delete foods. Entries cannot lose their food                                                                              |
| Nutrients        | 8 real columns (kcal, protein, carbs, sugars, fat, saturated fat, fiber, salt) + a JSON column for vitamins/minerals/the rest            |

## Database

Migration: `supabase/migrations/20261207120000_initial_schema.sql`

- `profiles`: `id`, `display_name`, `coach_id`, `show_macros`. Created automatically on signup.
- `foods`: cached Open Food Facts products and custom foods, with `unit`, nutrition per 100, `nutrients` JSON, serving info.
- `log_entries`: `user_id` (whose day), `created_by`, `food_id`, `entry_date`, `meal_slot`, `status`, `amount`, `eaten_at`.
- View `log_entries_with_nutrition`: entries joined with food name and calculated nutrition.
- View `daily_totals`: per person per day, eaten entries only; calories, 8 nutrients, summed micronutrients, `entries_eaten`, `entries_missing_data`.

Row Level Security (RLS) in short:

- Entries: you may read/write entries that are yours or belong to someone whose `coach_id` is you.
- Foods: everyone logged in reads all foods and can add foods as themselves; only custom foods are editable (by creator or their coach); no deletes.
- Profiles: read yourself and people you coach; the app may only change `display_name` (`coach_id` and `show_macros` are set in the dashboard).
- Entries: the app may not change `user_id` or `created_by`.

## Rules for the app code

- Totals for the coach screen come from `daily_totals` (it already filters to eaten). Never sum `log_entries_with_nutrition` without filtering `status = 'eaten'`.
- Show the coach "N items have no data" when `entries_missing_data > 0`, because the totals are then an undercount.
- Label micronutrient totals as partial (only foods with that data are counted).
- "Am I a coach?" = does any profile have `coach_id = my id`. "May I see numbers?" = coach, or my `show_macros` is true.
- When caching an Open Food Facts product: insert, ignore duplicate barcodes, then select by barcode.
- Clean Open Food Facts values before inserting (set negative or absurd values to null), or the insert can fail on our checks.

## Screens (v1)

Two tabs for both of you: **Log** and **Settings**. (Settings also holds the
week overview, so a better tab name may come later.) In v1 the coach is view
only and does not log their own food.

**Log**

- Day view with date navigation to any date. Planning = opening a future day
  and adding food.
- Only slots that have entries are shown, in fixed day order (breakfast,
  snack after breakfast, lunch, ...). An empty day shows an empty state.
- Each visible slot has its own "+" (slot preselected). A global "+" starts the
  same flow with an extra "which slot?" step.
- Planned items are shown faded with a checkbox; tapping it marks the item as
  eaten. Eaten items are solid. Entries stay editable and deletable after eaten.
- Numbers per item only when allowed (coach, or her `show_macros` is on).
- Coach: the same screen showing her day, read only (no "+", no ticking, no
  editing).

**Add food** (flow opened from Log, her only)

- Search or barcode scan, then amount (g/ml or servings), then slot (skipped
  when started from a slot's "+").
- Status defaults by date: today or past = eaten, future = planned. Can be
  switched either way.

**Settings**

- Display name, sign out, a read-only line showing the coach link.
- Week overview from `daily_totals` per day. Same for both of you, and shown
  only when numbers are visible (coach always, her only if `show_macros`).

## Supabase setup checklist (when applying the migration)

1. Install CLI, `supabase init`, `supabase login`, `supabase link --project-ref ozfdhcvdhnlvonkvtmpr`, `supabase db push`.
2. Create both accounts (Authentication -> Users).
3. In the Table Editor: set her `coach_id` to your profile id; set `show_macros` if wanted.
4. Turn off public sign-ups (Authentication -> Sign In / Providers).

Status: migration pushed, both accounts created, coach link set.

## Not in v1 / later

- Food "archive" (hide from search but keep for history).
- Refreshing cached Open Food Facts data.
- Toggling `show_macros` from inside the app (needs a small database function).
- A second food source (USDA FoodData Central) for generic foods.
- Planned-day totals view.
- Day total (kcal and macros) at the top of the Log screen.
- Week overview details: how many days, going back to earlier weeks, tapping a
  day for sugars/fibre/salt/vitamins (vitamins labelled as partial).
- Weight tracker (needs its own table, probably a third tab).
- Coach logging and planning from the app (the database already allows it).

## Still to plan

1. Add food flow in detail: search results, barcode scan, amount entry.
2. Open Food Facts integration: search/lookup, mapping to `foods`.
3. Auth: sign-in method and session handling.
4. App structure: Expo Router layout, Supabase client, data fetching.

Before writing Expo code, check the docs matching the `expo` version in
`package.json` (see `AGENTS.md`).
