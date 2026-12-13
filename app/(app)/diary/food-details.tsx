import { BackButton } from "@components/ui/buttons/BackButton"
import { Button } from "@components/ui/buttons/Button"
import { TextInput } from "@components/ui/text-input/TextInput"
import { Host, Picker } from "@expo/ui"
import {
  getDefaultMealSlot,
  MEAL_SLOTS,
  type MealSlot,
} from "@lib/food/meal-slots"
import {
  DEFAULT_AMOUNT,
  getDefaultAmount,
  getFoodUnit,
  getUnitOptions,
  type PortionUnit,
} from "@lib/food/portion"
import { findFood, type ResolvedFood } from "@lib/food/resolve-food"
import { useLocalSearchParams } from "expo-router"
import { useEffect, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

type State =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error" }
  | { status: "ready"; food: ResolvedFood }

export default function FoodDetailScreen() {
  const { t } = useTranslation()
  const { code } = useLocalSearchParams<{ code: string }>()
  const [state, setState] = useState<State>({ status: "loading" })
  // Bumped by the retry button to run the effect (and so findFood) again.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!code) return

    let cancelled = false

    findFood(code)
      .then((food) => {
        if (cancelled) return
        setState(food ? { status: "ready", food } : { status: "notFound" })
      })
      .catch(() => {
        if (cancelled) return
        setState({ status: "error" })
      })

    return () => {
      cancelled = true
    }
  }, [code, reloadKey])

  const retry = () => {
    setState({ status: "loading" })
    setReloadKey((key) => key + 1)
  }

  if (!code || state.status === "notFound") {
    return (
      <StatusScreen>
        <Text>{t("diary.details.notFound")}</Text>
      </StatusScreen>
    )
  }

  if (state.status === "loading") {
    return (
      <StatusScreen>
        <ActivityIndicator />
      </StatusScreen>
    )
  }

  if (state.status === "error") {
    return (
      <StatusScreen>
        <Text>{t("diary.details.error")}</Text>
        <Button onPress={retry}>{t("common.retry")}</Button>
      </StatusScreen>
    )
  }

  return <FoodDetailContent food={state.food} />
}

/** Back button plus centred content: the shell of the loading, not found and error screens. */
function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.container}>
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <View style={styles.centered}>{children}</View>
    </SafeAreaView>
  )
}

/** The ready layout: the food, plus the amount, unit and meal the user picks. */
function FoodDetailContent({ food }: { food: ResolvedFood }) {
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

  return (
    <SafeAreaView style={styles.container}>
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <View style={styles.info}>
        <Text style={styles.name}>{food.name}</Text>
        {food.brand ? <Text style={styles.brand}>{food.brand}</Text> : null}
        {food.kcal_per_100 != null && (
          <Text>
            {t("diary.details.calories", {
              value: Math.round(food.kcal_per_100),
            })}
          </Text>
        )}
        {food.protein_per_100 != null && (
          <Text>
            {t("diary.details.protein", {
              value: Math.round(food.protein_per_100),
            })}
          </Text>
        )}
        {food.carbs_per_100 != null && (
          <Text>
            {t("diary.details.carbs", {
              value: Math.round(food.carbs_per_100),
            })}
          </Text>
        )}
        {food.fat_per_100 != null && (
          <Text>
            {t("diary.details.fat", { value: Math.round(food.fat_per_100) })}
          </Text>
        )}
      </View>
      {/* TODO: not finished. Extract into components/food/PortionInput.tsx (amount, unit + onChange props). Still to do: parse the amount (comma decimals), validate with toStoredAmount + validateAmount, and feed the stored amount into scaleNutrition for the live macros. */}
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
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  container: { flex: 1, padding: 16 },
  info: { flex: 1 },
  name: { fontSize: 24, fontWeight: "bold" },
  brand: { color: "#888", fontSize: 16, marginBottom: 8 },
})
