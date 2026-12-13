import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useLocalSearchParams } from "expo-router"
import { View, Text, StyleSheet } from "react-native"

export default function FoodDetailScreen() {
  const { food: raw } = useLocalSearchParams<{ food: string }>()
  const food: FoodRowInput | null = raw ? JSON.parse(raw) : null

  if (!food) {
    return (
      <View style={styles.centered}>
        <Text>No food details available.</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{food.name}</Text>
      {food.brand ? <Text style={styles.brand}>{food.brand}</Text> : null}
      {food.kcal_per_100 != null && (
        <Text>Calories: {Math.round(food.kcal_per_100)} kcal</Text>
      )}
      {food.protein_per_100 != null && (
        <Text>Protein: {Math.round(food.protein_per_100)}g</Text>
      )}
      {food.carbs_per_100 != null && (
        <Text>Carbs: {Math.round(food.carbs_per_100)}g</Text>
      )}
      {food.fat_per_100 != null && (
        <Text>Fat: {Math.round(food.fat_per_100)}g</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, padding: 16 },
  name: { fontSize: 24, fontWeight: "bold" },
  brand: { fontSize: 16, color: "#888", marginBottom: 8 },
})
