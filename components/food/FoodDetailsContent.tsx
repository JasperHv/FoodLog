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
import { useTheme } from "@lib/theme"
import { useRouter } from "expo-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ScrollView, StyleSheet, Text, View } from "react-native"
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
 * @param props.onEditFood Opens the food for editing; the Edit button shows only when given.
 * @param props.showMacros Whether the user may see numbers (required, no default); false hides the calories, macros and nutrition facts.
 */
export function FoodDetailsContent({
  food,
  date,
  initialMealSlot,
  showMacros,
  onEditFood,
}: {
  food: ResolvedFood
  date: string
  initialMealSlot?: MealSlot
  showMacros: boolean
  onEditFood?: () => void
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { dismissTo } = useRouter()
  const { add, isSaving, addError } = useAddFoodToDiary()

  const [mealSlot, setMealSlot] = useState<MealSlot>(
    () => initialMealSlot ?? getDefaultMealSlot(new Date()),
  )
  // One serving for a custom food with a serving size, otherwise see getDefaultPortion.
  const [amount, setAmount] = useState(() =>
    String(getDefaultPortion(food).amount),
  )
  const [unit, setUnit] = useState<PortionUnit>(
    () => getDefaultPortion(food).unit,
  )

  // The exact amount (in g or ml) while the field shows a rounded conversion of
  // it. Set by a unit change, cleared as soon as the user types.
  const [exactBase, setExactBase] = useState<number | null>(null)

  const parsed = parseAmount(amount)
  const baseAmount = exactBase ?? toStoredAmount(parsed, unit, food) // 2 servings of 30 g gives 60
  const amountResult = validateAmount(baseAmount) // { valid: true, amount } or { valid: false, reason }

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

  const nutrition = amountResult.valid
    ? scaleNutrition(food, amountResult.amount)
    : NO_NUTRITION // every field null

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
        {onEditFood ? (
          <Button
            accessibilityLabel={t("customFood.editFood")}
            icon="pencil"
            onPress={onEditFood}
            type="ghost"
          />
        ) : null}
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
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
      {addError ? (
        <Text style={[styles.error, { color: theme.colors.textSecondary }]}>
          {t("diary.details.addError")}
        </Text>
      ) : null}
      <Button
        onPress={handleAddToDiary}
        status={isSaving ? "loading" : amountResult.valid ? "idle" : "disabled"}
        style={styles.button}
        variant="secondary"
      >
        {t("diary.details.addButton")}
      </Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  topBar: { flexDirection: "row", justifyContent: "space-between" },
  content: { gap: 16, paddingBottom: 16, paddingTop: 8 },
  header: { alignItems: "center", gap: 2, paddingVertical: 8 },
  name: { fontSize: 26, fontWeight: "800", textAlign: "center" },
  brand: { fontSize: 16, textAlign: "center" },
  button: { marginBottom: 8, marginTop: 8 },
  error: { fontSize: 14, textAlign: "center" },
})
