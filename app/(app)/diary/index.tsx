import { DateStrip } from "@components/diary/DateStrip"
import { DiaryDayHeader } from "@components/diary/DiaryDayHeader"
import { EntryActionsSheet } from "@components/diary/EntryActionsSheet"
import { MealSection } from "@components/diary/MealSection"
import { Button } from "@components/ui/buttons/Button"
import { sumEaten } from "@lib/diary/day-totals/day-totals"
import { canToggleStatus } from "@lib/diary/entry-status/entry-status"
import { groupByMeal } from "@lib/diary/meal-groups/meal-groups"
import { useLogEntriesForDay } from "@lib/hooks/use-log-entries-for-day"
import { useSelectedDate } from "@lib/hooks/use-selected-date"
import type { DayEntry } from "@lib/supabase/api/types"
import { useProfile } from "@lib/profile/ProfileProvider"
import { useTheme } from "@lib/theme"
import type { MealSlot } from "@lib/food/meal-slots/meal-slots"
import { useRouter } from "expo-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import {
  AccessibilityInfo,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { SafeAreaView } from "react-native-screens/experimental"

export default function DiaryScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { navigate } = useRouter()
  const { top } = useSafeAreaInsets()
  // False until the profile has loaded, so numbers never flash for someone who
  // may not see them.
  const { showMacros } = useProfile()

  const { today, selectedDate, setSelectedDate } = useSelectedDate()
  const {
    entries,
    isLoading,
    error,
    refetch,
    toggleEntry,
    deleteEntry,
    pendingIds,
    toggleError,
    deleteError,
  } = useLogEntriesForDay(selectedDate)

  // The entry whose sheet is open. Looked up in the list on every render, so the
  // sheet shows its current status and closes if the entry disappears.
  const [sheetEntryId, setSheetEntryId] = useState<string | null>(null)
  const sheetEntry = entries.find((e) => e.id === sheetEntryId) ?? null

  const groups = groupByMeal(entries)
  const totals = sumEaten(entries)

  // Opens the search for the shown day, and for one meal when "+" of a meal is tapped.
  const addFood = (mealSlot?: MealSlot) =>
    navigate({
      pathname: "/(app)/diary/food-search",
      params: { date: selectedDate, ...(mealSlot && { mealSlot }) },
    })

  // Opens the edit screen for one entry.
  const editEntry = (entry: DayEntry) => {
    if (!entry.id) return
    navigate({ pathname: "/(app)/diary/edit-entry", params: { id: entry.id } })
  }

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
        <DiaryDayHeader showMacros={showMacros} totals={totals} />
        {error ? (
          <View style={styles.message}>
            <Text style={{ color: theme.colors.danger }}>
              {t("diary.loadError")}
            </Text>
            <Button onPress={refetch} variant="secondary">
              {t("common.retry")}
            </Button>
          </View>
        ) : null}
        {toggleError ? (
          <Text style={{ color: theme.colors.danger }}>
            {t("diary.toggleError")}
          </Text>
        ) : null}
        {deleteError ? (
          <Text style={{ color: theme.colors.danger }}>
            {t("diary.deleteError")}
          </Text>
        ) : null}
        {isLoading ? (
          <ActivityIndicator style={styles.loading} />
        ) : groups.length > 0 ? (
          groups.map((group) => (
            <MealSection
              group={group}
              key={group.slot}
              onAdd={addFood}
              onPressActions={(entry) => setSheetEntryId(entry.id)}
              onPressEntry={editEntry}
              pendingIds={pendingIds}
              showMacros={showMacros}
            />
          ))
        ) : error ? null : (
          <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>
            {t("diary.empty")}
          </Text>
        )}
      </ScrollView>
      <EntryActionsSheet
        canToggle={canToggleStatus(selectedDate, today)}
        entry={sheetEntry}
        onClose={() => setSheetEntryId(null)}
        onEdit={editEntry}
        onDelete={(entry) => {
          // The row disappears under a screen reader's focus, so say how it ended.
          void deleteEntry(entry).then((outcome) => {
            if (outcome === "ignored") return
            AccessibilityInfo.announceForAccessibility(
              outcome === "deleted"
                ? t("diary.entry.deleted", { name: entry.food_name ?? "" })
                : t("diary.deleteError"),
            )
          })
        }}
        onToggle={toggleEntry}
        pending={sheetEntry?.id != null && pendingIds.has(sheetEntry.id)}
      />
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
          onPress={() => addFood()}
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
  loading: { marginTop: 32 },
  message: { alignItems: "flex-start", gap: 8 },
  empty: { fontSize: 15, marginTop: 32, textAlign: "center" },
  fabLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 16,
  },
})
