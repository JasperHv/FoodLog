import { BackButton } from "@components/ui/buttons/BackButton"
import { Button } from "@components/ui/buttons/Button"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useLocalSearchParams } from "expo-router"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function FoodDetailScreen() {
  const { t } = useTranslation()
  const { food: raw } = useLocalSearchParams<{ food: string }>()
  const food: FoodRowInput | null = raw ? JSON.parse(raw) : null

  if (!food) {
    return (
      <SafeAreaView style={styles.container}>
        <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
        <View style={styles.centered}>
          <Text>{t("diary.details.empty")}</Text>
        </View>
      </SafeAreaView>
    )
  }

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
      <Button onPress={() => console.log("Adding food to diary:", food.name)}>
        {t("diary.details.addButton")}
      </Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { flex: 1, padding: 16 },
  info: { flex: 1 },
  name: { fontSize: 24, fontWeight: "bold" },
  brand: { color: "#888", fontSize: 16, marginBottom: 8 },
})
