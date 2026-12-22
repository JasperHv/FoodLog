import { roundTo } from "@lib/food/helpers/round"
import {
  GRAMS_PER_UNIT,
  NUTRIENT_DEFS,
  type NutrientDef,
} from "@lib/food/nutrition/nutrient-defs"
import type { FoodUnit } from "@lib/food/portion/portion"
import {
  MAX_PER_100,
  MAX_SALT_PER_100,
  MAX_SERVING,
} from "@lib/open-food-facts/api/mapper/helpers"
import type { TablesInsert } from "@lib/supabase/database.types"
import {
  parseOptionalNumber,
  type NumberError,
} from "./parse-optional-number"

/** The longest name, brand or serving label we accept. */
export const MAX_TEXT_LENGTH = 120

/** Most grams of one nutrient that fit in 100 g (or 100 ml). */
const MAX_GRAMS_PER_100 = 100

/** The eight nutrients that have their own column, in form order. */
export const MAIN_FIELDS = [
  { id: "kcal", column: "kcal_per_100", max: MAX_PER_100 },
  { id: "protein", column: "protein_per_100", max: MAX_PER_100 },
  { id: "carbs", column: "carbs_per_100", max: MAX_PER_100 },
  { id: "sugars", column: "sugars_per_100", max: MAX_PER_100 },
  { id: "fat", column: "fat_per_100", max: MAX_PER_100 },
  { id: "saturatedFat", column: "saturated_fat_per_100", max: MAX_PER_100 },
  { id: "fiber", column: "fiber_per_100", max: MAX_PER_100 },
  { id: "salt", column: "salt_per_100", max: MAX_SALT_PER_100 },
] as const

export type MainFieldId = (typeof MAIN_FIELDS)[number]["id"]

/** A nutrient stored in the `nutrients` JSON (vitamins, minerals, ...). */
export type MicroDef = Extract<NutrientDef, { keys: string[] }>

/** The JSON nutrients the form offers, in display order. */
export const MICRO_DEFS = NUTRIENT_DEFS.filter(
  (def): def is MicroDef => "keys" in def,
)

/** Everything the form holds, as the text the user typed. */
export type CustomFoodFormValues = {
  name: string
  brand: string
  unit: FoodUnit
  servingAmount: string
  servingLabel: string
  /** Per 100 g or ml, in grams (kcal for calories). */
  main: Record<MainFieldId, string>
  /** Per 100 g or ml in the nutrient's display unit (mg, µg or g), by `MicroDef.id`. */
  micro: Record<string, string>
}

export const EMPTY_FORM_VALUES: CustomFoodFormValues = {
  name: "",
  brand: "",
  unit: "g",
  servingAmount: "",
  servingLabel: "",
  main: {
    kcal: "",
    protein: "",
    carbs: "",
    sugars: "",
    fat: "",
    saturatedFat: "",
    fiber: "",
    salt: "",
  },
  micro: {},
}

/** Why a field was rejected; the screen turns it into a translated message. */
export type FieldError =
  | NumberError
  | "required"
  | "too_long"
  | "not_positive"
  | "amount_required"

/** `main.kcal`, `micro.sodium`, or one of the text fields. */
export type FieldKey =
  | "name"
  | "brand"
  | "servingAmount"
  | "servingLabel"
  | `main.${MainFieldId}`
  | `micro.${string}`

export type FormErrors = Partial<Record<FieldKey, FieldError>>

/** The `foods` columns the form decides. `source`, `barcode` and `created_by` are not its business. */
export type CustomFoodRow = Pick<
  TablesInsert<"foods">,
  "name" | "brand" | "unit" | "serving_amount" | "serving_label"
> &
  Partial<
    Pick<
      TablesInsert<"foods">,
      (typeof MAIN_FIELDS)[number]["column"] | "nutrients"
    >
  >

export type ParseResult =
  | { ok: true; row: CustomFoodRow }
  | { ok: false; errors: FormErrors }

/** Trims a text field; blank becomes null. Records an error when it is too long. */
function parseText(
  text: string,
  key: FieldKey,
  errors: FormErrors,
): string | null {
  const value = text.trim()
  if (value.length > MAX_TEXT_LENGTH) errors[key] = "too_long"
  return value === "" ? null : value
}

/** The JSON key a nutrient is stored under: the one already there, else the first. */
function jsonKeyFor(def: MicroDef, existing: Record<string, unknown>): string {
  return def.keys.find((key) => key in existing) ?? def.keys[0]
}

/**
 * Checks what the user typed in the custom food form and turns it into a `foods`
 * row. Pure: no network, no React.
 *
 * - Name is required (1 to 120 characters); brand and serving label are optional.
 * - A serving label needs a serving amount (> 0), otherwise the label has no meaning.
 * - Numbers accept a comma; blank means unknown (null), never 0.
 * - Nutrition is read only when `showMacros` is true. When it is false the row
 *   has no nutrition keys at all, so an update cannot wipe numbers the user may
 *   not see.
 * - Micronutrients are typed in mg or µg and stored in grams per 100. The
 *   `nutrients` JSON is merged into `existingNutrients`: a nutrient the form
 *   shows is replaced (cleared when blank), one it does not know is kept.
 * @param values What the form holds.
 * @param options.showMacros Whether the user may see (and so enter) numbers.
 * @param options.existingNutrients The food's current `nutrients` JSON when editing.
 * @returns The row to save, or an error per field.
 */
export function parseCustomFoodForm(
  values: CustomFoodFormValues,
  {
    showMacros,
    existingNutrients = {},
  }: { showMacros: boolean; existingNutrients?: Record<string, unknown> },
): ParseResult {
  const errors: FormErrors = {}

  const name = parseText(values.name, "name", errors)
  if (name === null) errors.name = "required"
  const brand = parseText(values.brand, "brand", errors)
  const servingLabel = parseText(values.servingLabel, "servingLabel", errors)

  const serving = parseOptionalNumber(values.servingAmount, MAX_SERVING)
  let servingAmount: number | null = null
  if (!serving.ok) {
    errors.servingAmount = serving.error
  } else if (serving.value !== null && roundTo(serving.value, 2) === 0) {
    // The column stores two decimals and requires > 0, so 0.001 is 0 too.
    errors.servingAmount = "not_positive"
  } else {
    servingAmount = serving.value === null ? null : roundTo(serving.value, 2)
    if (servingAmount === null && servingLabel !== null) {
      errors.servingAmount = "amount_required"
    }
  }

  const row: CustomFoodRow = {
    name: name ?? "",
    brand,
    unit: values.unit,
    serving_amount: servingAmount,
    serving_label: servingLabel,
  }

  if (showMacros) {
    for (const { id, column, max } of MAIN_FIELDS) {
      const parsed = parseOptionalNumber(values.main[id], max)
      if (parsed.ok) row[column] = parsed.value
      else errors[`main.${id}`] = parsed.error
    }

    const nutrients: Record<string, number> = {}
    for (const [key, value] of Object.entries(existingNutrients)) {
      if (typeof value === "number") nutrients[key] = value
    }
    for (const def of MICRO_DEFS) {
      const grams = GRAMS_PER_UNIT[def.unit]
      const parsed = parseOptionalNumber(
        values.micro[def.id] ?? "",
        MAX_GRAMS_PER_100 / grams,
      )
      if (!parsed.ok) {
        errors[`micro.${def.id}`] = parsed.error
        continue
      }
      const key = jsonKeyFor(def, existingNutrients)
      for (const other of def.keys) delete nutrients[other]
      // Float noise: 5.3 mg is 0.0053 g, not 0.005300000000000001.
      if (parsed.value !== null) nutrients[key] = roundTo(parsed.value * grams, 9)
    }
    row.nutrients = nutrients
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, row }
}
