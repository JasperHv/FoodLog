import { MacroSummary } from "@components/food/MacroSummary"
import type { DayTotals } from "@lib/diary/day-totals/day-totals"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"

type Props = {
  /** The day's eaten totals, from `sumEaten`. */
  totals: DayTotals
  /** False hides the whole header (kcal included), for people who must not see numbers. */
  showMacros?: boolean
}

/**
 * The day's eaten totals: calories on a full-width row, then carbs, protein and fat, with a note when some
 * eaten entries have no data (the totals are then a lower bound).
 * Renders nothing when `showMacros` is off.
 * @param props.totals The day's totals.
 * @param props.showMacros Defaults to true.
 */
export function DiaryDayHeader({ totals, showMacros = true }: Props) {
  const { t } = useTranslation()
  const theme = useTheme()

  if (!showMacros) return null

  return (
    <View style={styles.container}>
      <MacroSummary kcalOnOwnRow nutrition={totals} />
      {totals.entriesMissingData > 0 ? (
        <Text style={[styles.note, { color: theme.colors.textSecondary }]}>
          {t("diary.dayHeader.missingData")}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  note: { fontSize: 12 },
})
