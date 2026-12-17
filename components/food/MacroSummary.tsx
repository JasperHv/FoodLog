import type { PortionNutrition } from "@lib/food/nutrition/nutrition"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"

/** Shown instead of a value the food has no data for (never 0). */
const MISSING = "-"

type Props = {
  /** The nutrition of the amount the user picked, from `scaleNutrition`. */
  nutrition: Pick<PortionNutrition, "kcal" | "carbs_g" | "protein_g" | "fat_g">
  /** Puts calories on a full-width row above the three macro boxes. Default: all four in one row. */
  kcalOnOwnRow?: boolean
}

type BoxProps = {
  label: string
  value: number | null
  /** Shown after the value, when there is one. */
  unit?: string
}

function Box({ label, value, unit }: BoxProps) {
  const theme = useTheme()

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[styles.label, { color: theme.colors.textSecondary }]}
      >
        {label}
      </Text>
      <Text style={[styles.value, { color: theme.colors.textPrimary }]}>
        {value == null ? MISSING : value}
        {value != null && unit ? (
          <Text style={[styles.unit, { color: theme.colors.textSecondary }]}>
            {" "}
            {unit}
          </Text>
        ) : null}
      </Text>
    </View>
  )
}

/**
 * The four boxes of the details screen: calories, carbs, protein and fat of the
 * picked amount. A value the food has no data for shows "-", not 0.
 * @param props.nutrition The scaled nutrition of the picked amount.
 * @param props.kcalOnOwnRow Calories get a full-width row of their own.
 */
export function MacroSummary({ nutrition, kcalOnOwnRow = false }: Props) {
  const { t } = useTranslation()
  const unit = t("diary.details.amountUnit.g")

  const kcal = (
    <Box label={t("diary.details.macros.calories")} value={nutrition.kcal} />
  )
  const macros = (
    <>
      <Box
        label={t("diary.details.macros.carbs")}
        unit={unit}
        value={nutrition.carbs_g}
      />
      <Box
        label={t("diary.details.macros.protein")}
        unit={unit}
        value={nutrition.protein_g}
      />
      <Box
        label={t("diary.details.macros.fat")}
        unit={unit}
        value={nutrition.fat_g}
      />
    </>
  )

  if (kcalOnOwnRow) {
    return (
      <View style={styles.stack}>
        <View style={styles.row}>{kcal}</View>
        <View style={styles.row}>{macros}</View>
      </View>
    )
  }

  return (
    <View style={styles.row}>
      {kcal}
      {macros}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8 },
  stack: { gap: 8 },
  box: {
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  label: { fontSize: 12 },
  value: { fontSize: 18, fontWeight: "700" },
  unit: { fontSize: 12, fontWeight: "400" },
})
