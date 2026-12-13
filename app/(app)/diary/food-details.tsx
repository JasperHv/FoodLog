import { BackButton } from "@components/ui/buttons/BackButton"
import { Button } from "@components/ui/buttons/Button"
import { findFood, type ResolvedFood } from "@lib/food/resolve-food"
import { useLocalSearchParams } from "expo-router"
import { useEffect, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Host, Picker } from "@expo/ui"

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
  const [value, setValue] = useState("breakfast")
  const options = [
    { label: t("diary.mealSlots.breakfast"), value: "breakfast" },
    { label: t("diary.mealSlots.lunch"), value: "lunch" },
    { label: t("diary.mealSlots.dinner"), value: "dinner" },
    {
      label: t("diary.mealSlots.snack_after_breakfast"),
      value: "snack_after_breakfast",
    },
    {
      label: t("diary.mealSlots.snack_after_lunch"),
      value: "snack_after_lunch",
    },
    {
      label: t("diary.mealSlots.snack_after_dinner"),
      value: "snack_after_dinner",
    },
  ]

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

  const { food } = state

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
      <View>
        <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <Picker selectedValue={value} onValueChange={setValue}>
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

/** Back button plus centred content: the shell of the loading, not found and error screens. */
function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.container}>
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <View style={styles.centered}>{children}</View>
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
