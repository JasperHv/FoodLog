import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

type Props = {
  food: FoodRowInput
  onPress: (food: FoodRowInput) => void
}

type MacroProps = {
  label: string
  value: number | null | undefined
  color: string
}

function Macro({ label, value, color }: MacroProps) {
  if (value == null) return null
  return (
    <Text style={[styles.macro, { color }]}>
      {label} {Math.round(value)}g
    </Text>
  )
}

export function FoodSearchCard({ food, onPress }: Props) {
  const theme = useTheme()
  const { t } = useTranslation()
  // The nutrition values are per 100 g or per 100 ml, which is not the serving.
  const basis = t("diary.search.per100", { unit: food.unit ?? "g" })
  const hasMacros = [
    food.protein_per_100,
    food.carbs_per_100,
    food.fat_per_100,
  ].some((value) => value != null)

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(food)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? theme.states.pressed : 1,
        },
      ]}
    >
      <View style={styles.top}>
        <View style={styles.info}>
          <Text
            numberOfLines={1}
            style={[styles.name, { color: theme.colors.textPrimary }]}
          >
            {food.name}
          </Text>
          {food.brand ? (
            <Text
              numberOfLines={1}
              style={[styles.brand, { color: theme.colors.textSecondary }]}
            >
              {food.brand}
            </Text>
          ) : null}
        </View>
        {food.kcal_per_100 != null ? (
          <View style={styles.energy}>
            <Text style={[styles.kcal, { color: theme.colors.textPrimary }]}>
              {Math.round(food.kcal_per_100)} kcal
            </Text>
            <Text style={[styles.basis, { color: theme.colors.textSecondary }]}>
              {basis}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.macros}>
        {food.kcal_per_100 == null && hasMacros ? (
          <Text style={[styles.basis, { color: theme.colors.textSecondary }]}>
            {basis}:
          </Text>
        ) : null}
        <Macro
          label="P"
          value={food.protein_per_100}
          color={theme.colors.textSecondary}
        />
        <Macro
          label="C"
          value={food.carbs_per_100}
          color={theme.colors.textSecondary}
        />
        <Macro
          label="F"
          value={food.fat_per_100}
          color={theme.colors.textSecondary}
        />
        {food.serving_label ? (
          <Text
            numberOfLines={1}
            style={[styles.serving, { color: theme.colors.textSecondary }]}
          >
            · {food.serving_label}
          </Text>
        ) : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  top: { alignItems: "center", flexDirection: "row", gap: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: "600" },
  brand: { fontSize: 13 },
  energy: { alignItems: "flex-end" },
  kcal: { fontSize: 15, fontWeight: "600" },
  basis: { fontSize: 11 },
  macros: { flexDirection: "row", gap: 8 },
  macro: { fontSize: 12 },
  serving: { fontSize: 12, flexShrink: 1 },
})
