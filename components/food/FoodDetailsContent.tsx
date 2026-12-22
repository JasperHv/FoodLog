import { BackButton } from "@components/ui/buttons/BackButton"
import { Button } from "@components/ui/buttons/Button"
import {
  getDefaultMealSlot,
  type MealSlot,
} from "@lib/food/meal-slots/meal-slots"
import {
  scaleNutrition,
  type PortionNutrition,
} from "@lib/food/nutrition/nutrition"
import {
  convertAmountForUnit,
  getDefaultPortion,
  getFoodUnit,
  parseAmount,
  toStoredAmount,
  validateAmount,
  type PortionUnit,
} from "@lib/food/portion/portion"
import { type ResolvedFood } from "@lib/food/resolve-food/resolve-food"
import { useAddFoodToDiary } from "@lib/hooks/use-add-food-to-diary"
import { useUpdateEntry } from "@lib/hooks/use-update-entry"
import type { EditableEntryFields } from "@lib/supabase/api"
import { useTheme } from "@lib/theme"
import { useRouter } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  AccessibilityInfo,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { MacroSummary } from "./MacroSummary"
import { MealSlotInput } from "./MealSlotInput"
import { PortionInput } from "./PortionInput"
import { NutritionInfo } from "./NutritionInfo"

const NO_NUTRITION: PortionNutrition = {
  kcal: null,
  protein_g: null,
  carbs_g: null,
  sugars_g: null,
  fat_g: null,
  saturated_fat_g: null,
  fiber_g: null,
  salt_g: null,
}

/**
 * The ready layout of the food details screen: the food, plus the amount, unit
 * and meal the user picks. Holds that state itself, so it must only be rendered
 * once the food is loaded (the initial values come from the food).
 * @param props.food The loaded food, saved in our database or fresh from Open Food Facts.
 * @param props.date The diary day the food is added to, `YYYY-MM-DD`.
 * @param props.initialMealSlot The meal to preselect; defaults to the meal that fits the time of day.
 * @param props.onEditFood Opens the food for editing; "Edit food" shows next to the "Custom food" label only when given.
 * @param props.editEntry Set to edit an existing diary entry instead of adding the food: the entry's id and
 *   stored amount and meal. The screen then starts from those values and saves the changes to that entry.
 * @param props.showMacros Whether the user may see numbers (required, no default); false hides the calories, macros and nutrition facts.
 */
export function FoodDetailsContent({
  food,
  date,
  initialMealSlot,
  editEntry,
  showMacros,
  onEditFood,
}: {
  food: ResolvedFood
  date: string
  initialMealSlot?: MealSlot
  editEntry?: { id: string } & EditableEntryFields
  showMacros: boolean
  onEditFood?: () => void
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { dismissTo } = useRouter()
  const { add, isSaving, addError } = useAddFoodToDiary()

  const [mealSlot, setMealSlot] = useState<MealSlot>(
    () =>
      editEntry?.meal_slot ?? initialMealSlot ?? getDefaultMealSlot(new Date()),
  )
  // An entry stores its amount in g or ml, so editing one starts in the food's
  // own unit. Only a new entry gets the default portion (maybe "1 serving").
  const [initial] = useState(() =>
    editEntry
      ? { amount: editEntry.amount, unit: getFoodUnit(food) }
      : getDefaultPortion(food),
  )
  const [amount, setAmount] = useState(() => String(initial.amount))
  const [unit, setUnit] = useState<PortionUnit>(initial.unit)

  // The exact amount (in g or ml) while the field shows a rounded conversion of
  // it. Set by a unit change, cleared as soon as the user types.
  const [exactBase, setExactBase] = useState<number | null>(null)

  const parsed = parseAmount(amount)
  const baseAmount = exactBase ?? toStoredAmount(parsed, unit, food) // 2 servings of 30 g gives 60
  const amountResult = validateAmount(baseAmount) // { valid: true, amount } or { valid: false, reason }

  // Hooks cannot be conditional, so this also runs when adding. There the stored
  // fields are the draft itself, so nothing ever counts as changed and it is not used.
  const draft = { amount: baseAmount, meal_slot: mealSlot }
  const update = useUpdateEntry(editEntry?.id ?? "", editEntry ?? draft, draft)
  const entryGone = editEntry != null && update.saveError === "notFound"
  const saveErrorMessage =
    update.saveError === "notFound"
      ? t("diary.details.entryGone")
      : update.saveError === "failed"
        ? t("diary.details.saveError")
        : null
  // The message appears under the focused button, so say it for a screen reader.
  useEffect(() => {
    if (saveErrorMessage) {
      AccessibilityInfo.announceForAccessibility(saveErrorMessage)
    }
  }, [saveErrorMessage])

  // Back and swipe-down still work while saving, so a save can end after this
  // screen is gone. Dismissing then would close whatever screen is open by now.
  const isMounted = useRef(true)
  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const handleAmountChange = (text: string) => {
    setExactBase(null)
    setAmount(text)
  }

  // Keep the same quantity when the unit changes (30 g -> 1 serving): convert
  // the exact base amount, not the rounded number in the field, so 33 g shown as
  // 0.17 servings is still 33 g (and back). An empty or unconvertible field is
  // left as the user typed it.
  const handleUnitChange = (nextUnit: PortionUnit) => {
    const converted =
      amount.trim() === ""
        ? null
        : convertAmountForUnit(baseAmount, getFoodUnit(food), nextUnit, food)
    if (converted != null) {
      setAmount(String(converted))
      setExactBase(baseAmount)
    }
    setUnit(nextUnit)
  }

  // Editing the food can change or remove its serving size, which would silently
  // change a quantity picked in servings. So leave in g or ml.
  const handleEditFood = () => {
    if (unit !== getFoodUnit(food)) handleUnitChange(getFoodUnit(food))
    onEditFood?.()
  }

  const handleAddToDiary = async () => {
    if (!amountResult.valid) return
    const added = await add({
      food,
      amount: amountResult.amount,
      mealSlot,
      date,
    })
    if (added) dismissTo("/(app)/diary")
  }

  const handleSaveEntry = async () => {
    // The request holds what was filled in now, and success closes the screen, so
    // later typing would be lost. The form ignores touches while saving (below).
    Keyboard.dismiss()
    if (await update.save()) {
      // The screen closes under the screen reader's focus, so say how it ended.
      AccessibilityInfo.announceForAccessibility(
        t("diary.details.saved", { name: food.name }),
      )
      if (isMounted.current) dismissTo("/(app)/diary")
    }
  }

  const nutrition = amountResult.valid
    ? scaleNutrition(food, amountResult.amount)
    : NO_NUTRITION // every field null

  return (
    <SafeAreaView style={styles.container}>
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        pointerEvents={update.isSaving ? "none" : "auto"}
      >
        <View style={styles.header}>
          <Text style={[styles.name, { color: theme.colors.textPrimary }]}>
            {food.name}
          </Text>
          {food.brand ? (
            <Text style={[styles.brand, { color: theme.colors.textSecondary }]}>
              {food.brand}
            </Text>
          ) : null}
          {food.source === "custom" ? (
            <View style={styles.source}>
              <Text
                style={[styles.sourceText, { color: theme.colors.textSecondary }]}
              >
                {t("customFood.label")}
                {onEditFood ? " ·" : ""}
              </Text>
              {onEditFood ? (
                <Pressable
                  accessibilityRole="button"
                  hitSlop={12}
                  onPress={handleEditFood}
                  style={({ pressed }) => ({
                    opacity: pressed ? theme.states.pressed : 1,
                  })}
                >
                  <Text
                    style={[styles.editFood, { color: theme.colors.accent }]}
                  >
                    {t("customFood.editFood")}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
        {showMacros ? <MacroSummary nutrition={nutrition} /> : null}
        <PortionInput
          amount={amount}
          food={food}
          onAmountChange={handleAmountChange}
          onUnitChange={handleUnitChange}
          unit={unit}
        />
        <MealSlotInput onChange={setMealSlot} value={mealSlot} />
        {showMacros ? (
          <NutritionInfo
            amount={amountResult.valid ? amountResult.amount : null}
            food={food}
          />
        ) : null}
      </ScrollView>
      {editEntry ? (
        <>
          {saveErrorMessage ? (
            <Text style={[styles.error, { color: theme.colors.textSecondary }]}>
              {saveErrorMessage}
            </Text>
          ) : null}
          <Button
            onPress={
              entryGone ? () => dismissTo("/(app)/diary") : handleSaveEntry
            }
            status={
              update.isSaving
                ? "loading"
                : entryGone || update.canSave
                  ? "idle"
                  : "disabled"
            }
            style={styles.button}
            variant="secondary"
          >
            {entryGone ? t("common.close") : t("diary.details.saveButton")}
          </Button>
        </>
      ) : (
        <>
          {addError ? (
            <Text style={[styles.error, { color: theme.colors.textSecondary }]}>
              {t("diary.details.addError")}
            </Text>
          ) : null}
          <Button
            onPress={handleAddToDiary}
            status={
              isSaving ? "loading" : amountResult.valid ? "idle" : "disabled"
            }
            style={styles.button}
            variant="secondary"
          >
            {t("diary.details.addButton")}
          </Button>
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  content: { gap: 16, paddingBottom: 16, paddingTop: 8 },
  header: { alignItems: "center", gap: 2, paddingVertical: 8 },
  name: { fontSize: 26, fontWeight: "800", textAlign: "center" },
  brand: { fontSize: 16, textAlign: "center" },
  source: { flexDirection: "row", gap: 4, paddingTop: 4 },
  sourceText: { fontSize: 14 },
  editFood: { fontSize: 14, fontWeight: "600" },
  button: { marginBottom: 8, marginTop: 8 },
  error: { fontSize: 14, textAlign: "center" },
})
