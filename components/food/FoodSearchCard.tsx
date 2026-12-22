import { needsNutrition } from "@lib/food/custom-food/needs-nutrition"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useTheme } from "@lib/theme"
import { NeedsNutritionBadge } from "./NeedsNutritionBadge"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

type FoodSearchCardProps = {
  food: FoodRowInput
  /** False hides the calories, macros and the "needs nutrition" badge; name, brand and serving always show. */
  showMacros: boolean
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

/**
 * One food in the search results or the recents: name, brand, and (when allowed)
 * the calories and macros per 100 g or 100 ml.
 * @param props.food The food to show.
 * @param props.showMacros Whether the user may see numbers (required, no default).
 * @param props.onPress Called with the food when the card is pressed.
 */
export function FoodSearchCard({
  food,
  showMacros,
  onPress,
}: FoodSearchCardProps) {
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
          {showMacros && needsNutrition(food) ? <NeedsNutritionBadge /> : null}
        </View>
        {showMacros && food.kcal_per_100 != null ? (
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

      {showMacros || food.serving_label ? (
        <View style={styles.macros}>
          {showMacros && food.kcal_per_100 == null && hasMacros ? (
            <Text style={[styles.basis, { color: theme.colors.textSecondary }]}>
              {basis}:
            </Text>
          ) : null}
          {showMacros ? (
            <>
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
            </>
          ) : null}
          {food.serving_label ? (
            <Text
              numberOfLines={1}
              style={[styles.serving, { color: theme.colors.textSecondary }]}
            >
              {showMacros && hasMacros ? "· " : ""}
              {food.serving_label}
            </Text>
          ) : null}
        </View>
      ) : null}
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
