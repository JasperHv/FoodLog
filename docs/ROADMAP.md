# FoodLog: roadmap

What is built, what comes next, and what was deliberately left out. The design
and decisions are in [PLAN.md](PLAN.md). Update this file when a PR lands.

## Built

- Auth: sign-in, register, reset password.
- Food search on Open Food Facts, with recent foods (#16, #19).
- Food details and add to the diary, for any day and meal (#16, #20).
- Diary list: week strip, meals with kcal and share, day totals, eaten / planned
  checkbox, today follows the clock (#20).
- Delete an entry, from a small actions sheet (#21).
- Profile state and the rule for who sees numbers: coach, or `show_macros` (#22).
- Numbers hidden unless allowed, in the diary, details and search cards (#23).
- Edit an entry: amount and meal, from a row tap or the entry sheet. The day
  cannot be changed (#24).
- Custom foods: create one by hand from search, even with just a name, find it
  again in search, and edit it later (creator or coach), from the food's details
  or from a diary entry (#25).

## Next, in this order

1. **Hand it to her.**
2. **Barcode scan.** First update while she uses it. Needs the camera permission
   and a native module, so a dev build rebuild.
3. **Coach view of her logs.** Not designed yet. Open questions: a separate
   screen, or switching the diary to her; read-only, or able to plan for her (the
   database already allows it); which totals and micronutrients to show, including
   "N items have no data" when `entries_missing_data > 0`; where the week overview
   lives.
4. **Week overview in Settings**, from `daily_totals`, shown only when numbers
   are visible. Plus the rest of Settings: display name, sign out, coach link line.

## Known gaps

Raised in review or noticed along the way, and not done yet. Each has the reason.

- **Retry on a food that was not found** and a late `dismissTo` (#16): low value.
- **Idempotent insert** (#16): generate `log_entries.id` on the client
  (`expo-crypto` `randomUUID`, check against the SDK 58 docs), treat "no row
  returned" as success on retry, and drop `eaten_at` from `addFoodToDiary`.
- **Coach eligibility check on insert** (#16): only matters if the coach can write her entries.
- **Shared `foods` catalog** (#16): restrict who can write it and add a check
  constraint `(barcode is null) = (source = 'custom')`, then run
  `npm run generate:types`. Do this before public sign-ups open.
- **Status update checks only the row id** (#20): there is no move-entry feature
  and only two accounts. Still true after editing an entry (amount and meal
  only). Revisit if entries can move between days.
- **Destination day not shown on food-details** (#20): the entry only goes to the
  signed-in user's own diary after a tap.
- **Implicit "today" on food-details** (#20): kept on purpose; an entry belongs to
  the day the screen was opened (a late snack at 23:58 is that evening's).
- **Refetch after unmount** (#20): rare, one extra read.
- **Android and web**: not supported (iOS only), so SF Symbols are fine.
- **Haptics on delete** (#21): `expo-haptics` needs a dev build rebuild.
- **Coach deleting for the logger** (#21): untested. Whether the coach may edit
  or delete her entries is part of the coach view design.
- **Coach numbers appear a moment after the diary opens** (#23): the profile
  loads first; accepted for now.
- **Custom food search** (#25): all custom foods (at most 500) load once and are
  filtered on the phone. Search on the server if the catalogue grows.
- **Coach sees "Edit food" on any custom food** (#25): it should show for the
  coach's clients only. Do this with the coaching logic. The database already
  refuses other saves.
- **Failed custom food load is silent** (#25): like recents (see "Messages").
- **Two people editing one food** (#25): the last save wins.
- **Retry after a lost connection can create a food twice** (#25): needs a way to
  recognise a repeated save.
- **Edit screen has no component test** (#25): its rules and save hook are tested.
- **Deleting a custom food** (#25): not possible in the app; see "Food archive".
- **Messages**: a "couldn't load recents" message and an empty-history hint.

## Later (v2)

- Frequently logged foods (better than recents).
- Swipe between days, calendar or month picker, copy to another day.
- Move an entry to another day (needs the expected-day check from the known gap above, and a rule for its status).
- Goals (needs a migration), planned-day totals.
- Week overview details: more weeks, tap a day for sugars, fibre, salt and
  vitamins (labelled partial).
- Toggle `show_macros` from the app (needs a small database function).
- Food archive (hide from search, keep history); refresh cached Open Food Facts
  data; a second source (USDA FoodData Central) for generic foods.
- Weight tracker (its own table, probably a third tab).
- Coach planning or logging for her from the app (the database already allows it).
