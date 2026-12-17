import type { FoodNutrients, NutrientRow } from "@lib/food/nutrition/nutrient-defs"
import { buildNutrientRows } from "@lib/food/nutrition/nutrient-rows"
import { useTheme } from "@lib/theme"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

/** Shown instead of a value the food has no data for (never 0). */
const MISSING = "-"

/** How many rows show while the block is collapsed: the real-column nutrients. */
const PREVIEW_ROWS = 4

/** Shown below the preview rows to make clear there are more. */
const MORE = "..."

type Props = {
  /** The food's per-100 values: the real columns and the `nutrients` JSON. */
  food: FoodNutrients
  /** The picked amount in the food's own unit (g or ml), or null if it is invalid. */
  amount: number | null
}

/**
 * The collapsible "Nutrition facts" block of the details screen: sugars, fats,
 * fiber, salt, minerals and vitamins of the picked amount. Always lists every
 * nutrient; one the food has no data for shows "-", not 0. Starts collapsed,
 * showing the first `PREVIEW_ROWS` rows; the header toggles the full list.
 * @param props.food The food whose nutrients are shown.
 * @param props.amount The picked amount, or null for an invalid input (all "-").
 */
export function NutritionInfo({ food, amount }: Props) {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const [expanded, setExpanded] = useState(false)

  const rows = buildNutrientRows(food, amount)
  const visibleRows = expanded ? rows : rows.slice(0, PREVIEW_ROWS)
  const hasHiddenRows = visibleRows.length < rows.length

  /** "12.3 mg" with the language's decimal separator, or "-". */
  const formatValue = ({ value, unit }: NutrientRow) =>
    value == null
      ? MISSING
      : `${value.toLocaleString(i18n.language, { maximumFractionDigits: 20 })} ${unit}`

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((open) => !open)}
        style={styles.header}
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {t("diary.details.nutrientsTitle")}
        </Text>
        <SymbolView
          name={expanded ? "chevron.up" : "chevron.down"}
          size={16}
          tintColor={theme.colors.textSecondary}
        />
      </Pressable>
      <View style={styles.rows}>
        {visibleRows.map((row) => (
          <View key={row.id} style={styles.row}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {t(`diary.details.nutrients.${row.id}`)}
            </Text>
            <Text style={[styles.value, { color: theme.colors.textPrimary }]}>
              {formatValue(row)}
            </Text>
          </View>
        ))}
        {hasHiddenRows ? (
          <Text style={[styles.more, { color: theme.colors.textSecondary }]}>
            {MORE}
          </Text>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  title: { fontSize: 16, fontWeight: "600" },
  rows: { gap: 10, paddingBottom: 14 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: "600" },
  more: { fontSize: 14 },
})
