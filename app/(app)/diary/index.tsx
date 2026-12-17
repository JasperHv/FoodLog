import { DateStrip } from "@components/diary/DateStrip"
import { DiaryDayHeader } from "@components/diary/DiaryDayHeader"
import { MealSection } from "@components/diary/MealSection"
import { Button } from "@components/ui/buttons/Button"
import { toLocalDateString } from "@lib/date/local-date"
import { sumEaten } from "@lib/diary/day-totals/day-totals"
import { canToggleStatus } from "@lib/diary/entry-status/entry-status"
import { groupByMeal } from "@lib/diary/meal-groups/meal-groups"
import type { DayEntry } from "@lib/supabase/api"
import { useTheme } from "@lib/theme"
import { useRouter } from "expo-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { SafeAreaView } from "react-native-screens/experimental"

export default function DiaryScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { navigate } = useRouter()
  const { top } = useSafeAreaInsets()

  const today = toLocalDateString(new Date())
  const [selectedDate, setSelectedDate] = useState(today)
  // TODO: replaced by `useDiaryDay(selectedDate)`. Empty until then.
  const [entries, setEntries] = useState<DayEntry[]>([])

  const groups = groupByMeal(entries)
  const totals = sumEaten(entries)

  // Local only for now; the real toggle saves through the hook.
  const toggleEntry = (entry: DayEntry) =>
    setEntries((current) =>
      current.map((e) =>
        e.id === entry.id
          ? { ...e, status: e.status === "eaten" ? "planned" : "eaten" }
          : e,
      ),
    )

  const addFood = () => navigate("/(app)/diary/food-search")

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background, paddingTop: top },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <DateStrip
          onSelectDate={setSelectedDate}
          selectedDate={selectedDate}
          today={today}
        />
        <DiaryDayHeader totals={totals} />
        {groups.length > 0 ? (
          <>
            {groups.map((group) => (
              <MealSection
                canToggle={canToggleStatus(selectedDate, today)}
                group={group}
                key={group.slot}
                onAdd={addFood}
                onToggle={toggleEntry}
                pendingIds={new Set()}
              />
            ))}
          </>
        ) : (
          <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>
            {t("diary.empty")}
          </Text>
        )}
      </ScrollView>
      {/* NativeTabs draws the tab bar over the content. This SafeAreaView reads
          the insets of its own native view, which include the tab bar, so the
          button sits above it without hardcoded heights. */}
      <SafeAreaView
        edges={{ bottom: true }}
        pointerEvents="box-none"
        style={styles.fabLayer}
      >
        <Button
          accessibilityLabel={t("diary.addFood")}
          icon="plus"
          onPress={addFood}
          variant="secondary"
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // The bottom padding keeps the last entry clear of the "+" and the tab bar.
  content: {
    gap: 20,
    paddingBottom: 160,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  empty: { fontSize: 15, marginTop: 32, textAlign: "center" },
  fabLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 16,
  },
})
