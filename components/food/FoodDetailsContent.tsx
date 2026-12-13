import { BackButton } from "@components/ui/buttons/BackButton"
import { Button } from "@components/ui/buttons/Button"
import { TextInput } from "@components/ui/text-input/TextInput"
import { Host, Picker } from "@expo/ui"
import {
  getDefaultMealSlot,
  MEAL_SLOTS,
  type MealSlot,
} from "@lib/food/meal-slots"
import { scaleNutrition, type PortionNutrition } from "@lib/food/nutrition"
import {
  DEFAULT_AMOUNT,
  getDefaultAmount,
  getFoodUnit,
  getUnitOptions,
  toStoredAmount,
  validateAmount,
  type PortionUnit,
} from "@lib/food/portion"
import { type ResolvedFood } from "@lib/food/resolve-food"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { MacroSummary } from "./MacroSummary"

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
 */
export function FoodDetailsContent({ food }: { food: ResolvedFood }) {
  const { t } = useTranslation()

  const [mealSlot, setMealSlot] = useState<MealSlot>(() =>
    getDefaultMealSlot(new Date()),
  )
  const [amount, setAmount] = useState(() => String(getDefaultAmount(food)))
  const [unit, setUnit] = useState<PortionUnit>(() => getFoodUnit(food))

  const options = MEAL_SLOTS.map((slot) => ({
    label: t(`diary.mealSlots.${slot}`),
    value: slot,
  }))

  const unitOptions = getUnitOptions(food).map((value) => ({
    value,
    label: t(`diary.details.amountUnit.${value}`),
  }))

  const parsed = Number(amount.replace(",", "."))
  const stored = toStoredAmount(parsed, unit, food) // 2 servings of 30 g gives 60
  const validation = validateAmount(stored) // { valid: true, amount } or { valid: false, reason }
  const nutrition = validation.valid
    ? scaleNutrition(food, validation.amount)
    : NO_NUTRITION // every field null

  return (
    <SafeAreaView style={styles.container}>
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <View style={styles.info}>
        <Text style={styles.name}>{food.name}</Text>
        {food.brand ? <Text style={styles.brand}>{food.brand}</Text> : null}
        <MacroSummary nutrition={nutrition} />
      </View>
      {/* TODO: extract into components/food/PortionInput.tsx (amount, unit + onChange props). */}
      <View>
        <TextInput
          keyboardType="numeric"
          label={t("diary.details.amount")}
          placeholder={String(DEFAULT_AMOUNT)}
          value={amount}
          onChangeText={setAmount}
        />
        <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <Picker selectedValue={unit} onValueChange={setUnit}>
            {unitOptions.map((o) => (
              <Picker.Item key={o.value} label={o.label} value={o.value} />
            ))}
          </Picker>
        </Host>
      </View>

      {/* TODO: extract into components/food/MealInput.tsx (value + onChange props), with the options mapping. */}
      <View>
        <Text>{t("diary.details.eatenFor")}</Text>
        <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <Picker selectedValue={mealSlot} onValueChange={setMealSlot}>
            {options.map((o) => (
              <Picker.Item key={o.value} label={o.label} value={o.value} />
            ))}
          </Picker>
        </Host>
      </View>
      <Button onPress={() => console.log("Adding food to diary:", food.name)}>
        {t("diary.details.addButton")}
      </Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  info: { flex: 1 },
  name: { fontSize: 24, fontWeight: "bold" },
  brand: { color: "#888", fontSize: 16, marginBottom: 8 },
})
