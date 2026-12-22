import type { DayEntry } from "@lib/supabase/api/types"
import { useTheme } from "@lib/theme"
import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

/** Planned entries are shown faded. */
const PLANNED_OPACITY = 0.5

type DiaryEntryRowProps = {
  entry: DayEntry
  /** False hides the calories. The food name and amount always show. */
  showMacros: boolean
  /** True while a save is running for this entry; the status icon ignores taps. */
  pending?: boolean
  /** Called when the status icon is pressed, to open the entry's actions. */
  onPressActions: (entry: DayEntry) => void
  /** Called when the food and amount are pressed, to edit the entry. */
  onPressEntry: (entry: DayEntry) => void
}

/**
 * One diary entry: the food, its amount, its calories and, on the right, a status
 * icon (eaten or planned) that opens the entry's actions. Planned entries are
 * faded, eaten ones are solid; both show the same outlined circle.
 * @param props.entry The entry from `log_entries_with_nutrition`.
 * @param props.showMacros False hides the calories (required, no default).
 * @param props.pending Whether a save is running for this entry.
 * @param props.onPressActions Called when the status icon is pressed.
 * @param props.onPressEntry Called when the food and amount are pressed (not while saving).
 */
export function DiaryEntryRow({
  entry,
  showMacros,
  pending = false,
  onPressActions,
  onPressEntry,
}: DiaryEntryRowProps) {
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
      <Pressable
        accessibilityHint={t("diary.entry.editHint")}
        accessibilityLabel={t("diary.entry.editEntry", {
          name: entry.food_name ?? "",
        })}
        accessibilityRole="button"
        accessibilityState={{ busy: pending }}
        // The label replaces the child texts, so the brand and amount are the value.
        accessibilityValue={{ text: detail }}
        disabled={pending}
        onPress={() => onPressEntry(entry)}
        style={styles.info}
      >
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
      </Pressable>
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
          name="circle"
          size={26}
          tintColor={theme.colors.textSecondary}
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
