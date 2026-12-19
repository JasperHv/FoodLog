import type { DayEntry } from "@lib/supabase/api/types"
import { useTheme } from "@lib/theme"
import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

/** Planned entries are shown faded. */
const PLANNED_OPACITY = 0.5

type Props = {
  entry: DayEntry
  /** False hides the calories. The food name and amount always show. */
  showMacros?: boolean
  /** False hides the checkbox (future days are always planned). */
  canToggle: boolean
  /** True while the status change is being saved; the checkbox ignores taps. */
  pending?: boolean
  onToggle: (entry: DayEntry) => void
}

/**
 * One diary entry: a checkbox (eaten or planned), the food, its amount and its
 * calories. Planned entries are faded with an empty checkbox, eaten ones are
 * solid and ticked.
 * @param props.entry The entry from `log_entries_with_nutrition`.
 * @param props.showMacros False hides the calories.
 * @param props.canToggle Whether the checkbox is shown.
 * @param props.pending Whether a save is running for this entry.
 * @param props.onToggle Called when the checkbox is tapped.
 */
export function DiaryEntryRow({
  entry,
  showMacros = true,
  canToggle,
  pending = false,
  onToggle,
}: Props) {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const eaten = entry.status === "eaten"

  const amount =
    entry.amount == null
      ? null
      : `${entry.amount.toLocaleString(i18n.language, { maximumFractionDigits: 2 })} ${entry.food_unit ?? "g"}`
  const detail = [entry.food_brand, amount].filter(Boolean).join(" · ")

  return (
    <View style={[styles.row, { opacity: eaten ? 1 : PLANNED_OPACITY }]}>
      {canToggle ? (
        <Pressable
          accessibilityLabel={entry.food_name ?? undefined}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: eaten, busy: pending }}
          disabled={pending}
          hitSlop={8}
          onPress={() => onToggle(entry)}
        >
          <SymbolView
            name={eaten ? "checkmark.circle.fill" : "circle"}
            size={26}
            tintColor={eaten ? theme.colors.accent : theme.colors.textSecondary}
          />
        </Pressable>
      ) : null}
      <View style={styles.info}>
        <Text
          numberOfLines={1}
          style={[styles.name, { color: theme.colors.textPrimary }]}
        >
          {entry.food_name}
        </Text>
        {detail ? (
          <Text
            numberOfLines={1}
            style={[styles.detail, { color: theme.colors.textSecondary }]}
          >
            {detail}
          </Text>
        ) : null}
      </View>
      {showMacros ? (
        <Text style={[styles.kcal, { color: theme.colors.textSecondary }]}>
          {entry.kcal == null
            ? "-"
            : t("diary.entry.kcal", { kcal: Math.round(entry.kcal) })}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    paddingVertical: 8,
  },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "600" },
  detail: { fontSize: 13 },
  kcal: { fontSize: 14 },
})
