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
  /** True while a save is running for this entry; the status icon ignores taps. */
  pending?: boolean
  /** Called when the status icon is pressed, to open the entry's actions. */
  onPressActions: (entry: DayEntry) => void
}

/**
 * One diary entry: the food, its amount, its calories and, on the right, a status
 * icon (eaten or planned) that opens the entry's actions. Planned entries are
 * faded with an empty circle, eaten ones are solid and ticked.
 * @param props.entry The entry from `log_entries_with_nutrition`.
 * @param props.showMacros False hides the calories.
 * @param props.pending Whether a save is running for this entry.
 * @param props.onPressActions Called when the status icon is pressed.
 */
export function DiaryEntryRow({
  entry,
  showMacros = true,
  pending = false,
  onPressActions,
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
      <Pressable
        accessibilityLabel={t("diary.entry.actions", {
          name: entry.food_name ?? "",
        })}
        accessibilityRole="button"
        accessibilityState={{ busy: pending }}
        accessibilityValue={{
          text: eaten ? t("diary.entry.eaten") : t("diary.entry.planned"),
        }}
        disabled={pending}
        hitSlop={8}
        onPress={() => onPressActions(entry)}
      >
        <SymbolView
          name={eaten ? "checkmark.circle.fill" : "circle"}
          size={26}
          tintColor={eaten ? theme.colors.accent : theme.colors.textSecondary}
        />
      </Pressable>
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
