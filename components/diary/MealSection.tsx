import { Button } from "@components/ui/buttons/Button"
import type { MealGroup } from "@lib/diary/meal-groups/meal-groups"
import type { MealSlot } from "@lib/food/meal-slots/meal-slots"
import type { DayEntry } from "@lib/supabase/api/types"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"
import { DiaryEntryRow } from "./DiaryEntryRow"

type MealSectionProps = {
  group: MealGroup<DayEntry>
  /** False hides the meal's calories and share, and the calories on each row. */
  showMacros: boolean
  /** Ids of entries whose status change is being saved. */
  pendingIds: ReadonlySet<string>
  onAdd: (slot: MealSlot) => void
  onPressActions: (entry: DayEntry) => void
  onPressEntry: (entry: DayEntry) => void
}

/**
 * One meal of the day: its name, its eaten calories and share of the day, a "+"
 * to add food to this meal, and its entries.
 * @param props.group The meal from `groupByMeal`.
 * @param props.showMacros Whether the user may see numbers; passed on to each row.
 * @param props.onAdd Called with the meal slot when "+" is tapped.
 * @param props.onPressActions Called when an entry's status icon is pressed.
 * @param props.onPressEntry Called when an entry's food and amount are pressed.
 */
export function MealSection({
  group,
  showMacros,
  pendingIds,
  onAdd,
  onPressActions,
  onPressEntry,
}: MealSectionProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const meal = t(`diary.mealSlots.${group.slot}`)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.title}>
          <Text style={[styles.name, { color: theme.colors.textPrimary }]}>
            {meal}
          </Text>
          {showMacros ? (
            <Text
              style={[
                styles.kcal,
                { color: theme.colors.textSecondary },
                group.plannedOnly && styles.projected,
              ]}
            >
              {group.share == null
                ? t("diary.meal.kcal", { kcal: group.kcal })
                : t("diary.meal.kcalShare", {
                    kcal: group.kcal,
                    share: group.share,
                  })}
            </Text>
          ) : null}
        </View>
        <Button
          accessibilityLabel={t("diary.meal.add", { meal })}
          icon="plus"
          onPress={() => onAdd(group.slot)}
          type="ghost"
        />
      </View>
      {group.entries.map((entry, index) => (
        <DiaryEntryRow
          entry={entry}
          key={entry.id ?? `${group.slot}-${index}`}
          onPressActions={onPressActions}
          onPressEntry={onPressEntry}
          pending={entry.id != null && pendingIds.has(entry.id)}
          showMacros={showMacros}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 2 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    flexDirection: "row",
    flexShrink: 1,
    gap: 8,
    alignItems: "baseline",
  },
  name: { fontSize: 18, fontWeight: "700" },
  kcal: { fontSize: 14 },
  // A meal that is only planned shows a projection, so its numbers are faded.
  projected: { opacity: 0.5 },
})
