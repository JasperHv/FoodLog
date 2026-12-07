-- =============================================================================
-- FoodLog initial schema
-- Design: coach_id on profiles, nutrition calculated live through a view (no
-- frozen macros), 8 main nutrient columns + a JSON column for the rest, each
-- food has a unit (g or ml), and the app cannot delete foods.
-- Run order matters: types -> tables -> functions -> triggers -> view -> RLS.
-- Syntax notes for Supabase newcomers are in "NOTE:" comments.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. TYPES (enums)
-- -----------------------------------------------------------------------------
-- NOTE: a Postgres enum is a fixed list of allowed values. The order here is
-- the order Postgres sorts by, so ORDER BY meal_slot gives you a day timeline.
create type public.meal_slot as enum (
  'breakfast',
  'snack_after_breakfast',
  'lunch',
  'snack_after_lunch',
  'dinner',
  'snack_after_dinner'
);

create type public.entry_status as enum ('planned', 'eaten');

create type public.food_source as enum ('off', 'custom');  -- off = Open Food Facts

create type public.food_unit as enum ('g', 'ml');          -- solids in grams, drinks in millilitres


-- -----------------------------------------------------------------------------
-- 2. TABLES
-- -----------------------------------------------------------------------------

-- profiles: one row per user. Supabase keeps logins in auth.users (you can't
-- add columns there), so app data lives in our own profiles table, same id.
--
-- coach_id: "this person is coached by coach_id" (one coach per person).
--   Her row: coach_id = your id.  Your row: coach_id = null.
--   There is no role/is_coach column: you are a coach simply because someone's
--   coach_id points at you.
-- show_macros: "this person may see their own nutrition numbers" (default no).
--   The coach always sees numbers; the app uses this flag for everyone else.
-- You set coach_id and show_macros yourself in the Supabase dashboard; the app
-- is not allowed to change them (see column privileges in the RLS section).
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  coach_id     uuid references public.profiles (id) on delete set null,
  show_macros  boolean not null default false,
  created_at   timestamptz not null default now(),
  check (coach_id <> id)
);

-- foods: products from Open Food Facts (cached copy) AND custom foods.
-- A name-only placeholder is a custom food whose nutrient values are all null.
-- Nutrition is per 100 units of the food's own unit: per 100 g for solids,
-- per 100 ml for drinks (the Open Food Facts basis). Values are in grams,
-- except kcal.
create table public.foods (
  id                    uuid primary key default gen_random_uuid(),
  source                public.food_source not null,
  unit                  public.food_unit not null default 'g',
  barcode               text unique,           -- null for custom foods; unique = one cached row per product
  name                  text not null,
  brand                 text,

  -- Tier 1: the main nutrients as real columns (easy to sum and chart)
  kcal_per_100          numeric(7,2) check (kcal_per_100           >= 0),
  protein_per_100       numeric(7,2) check (protein_per_100        >= 0),
  carbs_per_100         numeric(7,2) check (carbs_per_100          >= 0),
  sugars_per_100        numeric(7,2) check (sugars_per_100         >= 0),  -- part of carbs
  fat_per_100           numeric(7,2) check (fat_per_100            >= 0),
  saturated_fat_per_100 numeric(7,2) check (saturated_fat_per_100  >= 0),  -- part of fat
  fiber_per_100         numeric(7,2) check (fiber_per_100          >= 0),
  salt_per_100          numeric(7,3) check (salt_per_100           >= 0),

  -- Tier 2: everything else (vitamins, minerals, sodium, ...) as JSON, keyed by
  -- the Open Food Facts nutrient name, value in grams per 100 g/ml, e.g.
  --   {"vitamin-c": 0.0053, "calcium": 0.12, "sodium": 0.4}
  -- No migration needed to store a new nutrient. Sparse for most products.
  nutrients             jsonb not null default '{}'::jsonb
                          check (jsonb_typeof(nutrients) = 'object'),  -- must be {"name": number, ...}

  serving_amount        numeric(7,2) check (serving_amount > 0), -- default serving in the food's unit; null => UI uses 100
  serving_label         text,                                    -- e.g. '1 slice', '1 bar', '1 glass'
  created_by            uuid not null references public.profiles (id),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- log_entries: ONE table for both planned and eaten food.
-- "Mark as eaten" = update status. Amount is stored in the food's own unit
-- (grams or millilitres); the UI turns servings into an amount
-- (servings * foods.serving_amount).
-- No macro columns here: nutrition is calculated live (see view below).
create table public.log_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,  -- whose day this is (her)
  created_by  uuid not null references public.profiles (id),                    -- who added it (her or coach)
  food_id     uuid not null references public.foods (id) on delete restrict,
  entry_date  date not null,                -- plain date: avoids timezone surprises, app sends local date
  meal_slot   public.meal_slot not null,
  status      public.entry_status not null default 'eaten',
  amount      numeric(7,2) not null check (amount > 0),  -- in the food's unit (g or ml)
  eaten_at    timestamptz,                  -- set when status becomes eaten; drives the timeline
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Most common query: "all entries for user X on day Y".
create index log_entries_user_date_idx on public.log_entries (user_id, entry_date);


-- -----------------------------------------------------------------------------
-- 3. FUNCTIONS + TRIGGERS
-- -----------------------------------------------------------------------------

-- Auto-create a profile when someone signs up.
-- NOTE: "security definer" = runs with the function owner's rights, needed
-- because the new user has no profile yet, so RLS would otherwise block it.
-- "set search_path = ''" is a Supabase security best practice; that's why
-- every table below is written with its public. prefix.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- Reusable access check used by the RLS policies below:
-- "is this row owned by me, or by someone I coach?"
-- (select auth.uid()) is wrapped in a select on purpose: Postgres then
-- evaluates it once per query instead of once per row (faster).
create function public.is_self_or_coach(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- "target" is the owner of the row being checked. security definer lets this
  -- function read profiles without triggering profiles' own RLS (which itself
  -- calls this function), avoiding an endless loop.
  select target = (select auth.uid())
      or exists (
        select 1 from public.profiles
        where id       = target
          and coach_id = (select auth.uid())
      );
$$;


-- Keep updated_at honest on both tables.
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger foods_touch_updated_at
  before update on public.foods
  for each row execute function public.touch_updated_at();

create trigger log_entries_touch_updated_at
  before update on public.log_entries
  for each row execute function public.touch_updated_at();


-- Keep eaten_at consistent with status: eaten => has a timestamp,
-- planned => none. The app may still send its own eaten_at (e.g. back-filling).
create function public.sync_eaten_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'eaten' then
    new.eaten_at := coalesce(new.eaten_at, now());
  else
    new.eaten_at := null;
  end if;
  return new;
end;
$$;

create trigger log_entries_sync_eaten_at
  before insert or update on public.log_entries
  for each row execute function public.sync_eaten_at();


-- -----------------------------------------------------------------------------
-- 4. VIEW: entries with live nutrition
-- -----------------------------------------------------------------------------
-- A view is a saved query that the app can read like a table. It stores no
-- data of its own; the numbers are calculated each time it is read.
-- The app reads from THIS instead of log_entries when it needs numbers:
-- nutrition = food value per 100 * amount / 100, calculated at read time.
-- Null in, null out: a placeholder food gives null numbers until it is filled in.
-- The jsonb micronutrients are not scaled here; the app multiplies by
-- (amount / 100) client-side when it wants to show them.
--
-- IMPORTANT: "security_invoker = true" makes the view obey the RLS policies of
-- the person querying it. Without it a view runs with its owner's rights and
-- would bypass RLS, showing everyone's data to everyone.
--
-- Columns are listed explicitly on purpose: "e.*" would freeze today's column
-- list, so a column added to log_entries later would silently not show up here.
create view public.log_entries_with_nutrition
with (security_invoker = true) as
select
  e.id, e.user_id, e.created_by, e.food_id, e.entry_date, e.meal_slot,
  e.status, e.amount, e.eaten_at, e.created_at, e.updated_at,
  f.name   as food_name,
  f.brand  as food_brand,
  f.unit   as food_unit,
  f.nutrients                                              as food_nutrients_per_100,
  round(f.kcal_per_100            * e.amount / 100, 2)     as kcal,
  round(f.protein_per_100         * e.amount / 100, 2)     as protein_g,
  round(f.carbs_per_100           * e.amount / 100, 2)     as carbs_g,
  round(f.sugars_per_100          * e.amount / 100, 2)     as sugars_g,
  round(f.fat_per_100             * e.amount / 100, 2)     as fat_g,
  round(f.saturated_fat_per_100   * e.amount / 100, 2)     as saturated_fat_g,
  round(f.fiber_per_100           * e.amount / 100, 2)     as fiber_g,
  round(f.salt_per_100            * e.amount / 100, 3)     as salt_g
from public.log_entries e
join public.foods f on f.id = e.food_id;


-- -----------------------------------------------------------------------------
-- 4b. VIEW: daily totals (eaten food only)
-- -----------------------------------------------------------------------------
-- One row per person per day, summing only entries with status = 'eaten'.
-- Planned food never counts, and no app query can forget that: the rule lives
-- here. The coach screen reads this view; read it with
--   where user_id = <her id> and entry_date between ... and ...
--
--   kcal                      the calorie total
--   protein_g .. salt_g       the 8 main nutrients, in grams
--   micronutrients            JSON, summed per nutrient across the day, in
--                             grams, e.g. {"vitamin-c": 0.0212, "calcium": 0.31}
--   entries_eaten             how many eaten entries make up the day
--   entries_missing_data      how many of those have no calorie data (e.g. a
--                             name-only placeholder). Sums skip nulls, so when
--                             this is above 0 the totals are an UNDERCOUNT and
--                             the UI should say so.
-- Micronutrient totals only include foods that have that nutrient filled in,
-- so they are partial by nature (Open Food Facts coverage is sparse).
create view public.daily_totals
with (security_invoker = true) as
with micro as (
  -- one row per person, day, and nutrient name: amount * per-100 value / 100
  select
    e.user_id,
    e.entry_date,
    n.key as nutrient,
    sum((n.value #>> '{}')::numeric * e.amount / 100) as total
  from public.log_entries e
  join public.foods f on f.id = e.food_id
  cross join lateral jsonb_each(f.nutrients) as n(key, value)
  where e.status = 'eaten'
    and jsonb_typeof(n.value) = 'number'      -- ignore any non-numeric junk
  group by e.user_id, e.entry_date, n.key
),
micro_json as (
  -- fold the per-nutrient rows back into one JSON object per person and day
  select
    user_id,
    entry_date,
    jsonb_object_agg(nutrient, round(total, 8)) as micronutrients
  from micro
  group by user_id, entry_date
),
macro as (
  select
    user_id,
    entry_date,
    coalesce(sum(kcal), 0)             as kcal,
    coalesce(sum(protein_g), 0)        as protein_g,
    coalesce(sum(carbs_g), 0)          as carbs_g,
    coalesce(sum(sugars_g), 0)         as sugars_g,
    coalesce(sum(fat_g), 0)            as fat_g,
    coalesce(sum(saturated_fat_g), 0)  as saturated_fat_g,
    coalesce(sum(fiber_g), 0)          as fiber_g,
    coalesce(sum(salt_g), 0)           as salt_g,
    count(*)                           as entries_eaten,
    count(*) filter (where kcal is null) as entries_missing_data
  from public.log_entries_with_nutrition
  where status = 'eaten'
  group by user_id, entry_date
)
select
  m.user_id,
  m.entry_date,
  m.kcal,
  m.protein_g,
  m.carbs_g,
  m.sugars_g,
  m.fat_g,
  m.saturated_fat_g,
  m.fiber_g,
  m.salt_g,
  coalesce(j.micronutrients, '{}'::jsonb) as micronutrients,
  m.entries_eaten,
  m.entries_missing_data
from macro m
left join micro_json j using (user_id, entry_date);


-- -----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------
-- NOTE: With RLS ON and no policy, nobody can read or write. Every policy
-- below opens exactly one door. "using" filters which EXISTING rows you can
-- touch; "with check" validates the NEW row values on insert/update.
-- "to authenticated" = logged-in users only (anonymous visitors get nothing).

alter table public.profiles    enable row level security;
alter table public.foods       enable row level security;
alter table public.log_entries enable row level security;

-- profiles: see yourself, and see athletes you coach. Edit only yourself.
create policy "profiles: read self or coached"
  on public.profiles for select to authenticated
  using (public.is_self_or_coach(id));

create policy "profiles: update self"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Lock coach_id and show_macros: RLS decides which ROWS you can update, but
-- not which COLUMNS. So we use column privileges: the app may only update
-- display_name. Without this she could edit her own coach_id (unlinking you)
-- or switch show_macros on for herself.
-- (You change those in the Supabase dashboard, which is not restricted.)
revoke update on public.profiles from authenticated;
grant  update (display_name) on public.profiles to authenticated;

-- The app decides what to show with:
--   "Am I a coach?"        select 1 from profiles where coach_id = <my id> limit 1
--   "May I see my macros?" select show_macros from profiles where id = <my id>
-- Coach => always show numbers. Otherwise => show numbers only if show_macros.

-- foods: shared catalogue. Everyone logged in can read all foods.
create policy "foods: read all"
  on public.foods for select to authenticated
  using (true);

-- Anyone can add a food (caching an OFF product, or a custom one), as themselves.
create policy "foods: insert as self"
  on public.foods for insert to authenticated
  with check (created_by = (select auth.uid()));

-- Only CUSTOM foods are editable, by the creator or their coach.
-- (This is how you fill in a placeholder she created.)
-- There is deliberately no delete policy: the app cannot delete foods
-- (clean up in the dashboard if ever needed). Entries also refuse to lose
-- their food (on delete restrict), so history stays safe.
create policy "foods: edit custom"
  on public.foods for update to authenticated
  using (source = 'custom' and public.is_self_or_coach(created_by))
  with check (source = 'custom' and public.is_self_or_coach(created_by));

-- log_entries: full access to your own rows AND rows of athletes you coach.
create policy "entries: read"
  on public.log_entries for select to authenticated
  using (public.is_self_or_coach(user_id));

create policy "entries: insert"
  on public.log_entries for insert to authenticated
  with check (public.is_self_or_coach(user_id) and created_by = (select auth.uid()));

create policy "entries: update"
  on public.log_entries for update to authenticated
  using (public.is_self_or_coach(user_id))
  with check (public.is_self_or_coach(user_id));

create policy "entries: delete"
  on public.log_entries for delete to authenticated
  using (public.is_self_or_coach(user_id));

-- Column lock (same trick as profiles): the app may edit what the entry IS,
-- but not whose it is (user_id) or who added it (created_by).
-- Triggers (updated_at, eaten_at) still work; they are not limited by this.
revoke update on public.log_entries from authenticated;
grant  update (food_id, entry_date, meal_slot, status, amount, eaten_at)
  on public.log_entries to authenticated;


-- =============================================================================
-- END OF SCHEMA
-- =============================================================================
