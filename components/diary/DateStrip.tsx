import { Button } from "@components/ui/buttons/Button"
import { addDays, weekDays } from "@lib/date/week"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

type Props = {
  /** The shown day, `YYYY-MM-DD`. The strip shows its Monday-to-Sunday week. */
  selectedDate: string
  /** The device's local date, `YYYY-MM-DD`; this day gets the "today" mark. */
  today: string
  onSelectDate: (date: string) => void
}

/** Formats a `YYYY-MM-DD` date. The date is UTC midnight, so the format must read it as UTC. */
function format(
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
    ...options,
    timeZone: "UTC",
  })
}

/**
 * The week bar at the top of the diary: the month, arrows that move a whole
 * week, and the seven days of the selected day's week (Monday to Sunday).
 * Tapping a day selects it; today is outlined.
 * @param props.selectedDate The shown day.
 * @param props.today The device's local date.
 * @param props.onSelectDate Called with the day that was tapped, or the same
 * weekday one week earlier or later for the arrows.
 */
export function DateStrip({ selectedDate, today, onSelectDate }: Props) {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const locale = i18n.language

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Button
          accessibilityLabel={t("diary.dateStrip.previousWeek")}
          icon="chevron.left"
          onPress={() => onSelectDate(addDays(selectedDate, -7))}
          type="ghost"
        />
        <Text style={[styles.month, { color: theme.colors.textPrimary }]}>
          {format(selectedDate, locale, { month: "long", year: "numeric" })}
        </Text>
        <Button
          accessibilityLabel={t("diary.dateStrip.nextWeek")}
          icon="chevron.right"
          onPress={() => onSelectDate(addDays(selectedDate, 7))}
          type="ghost"
        />
      </View>
      <View style={styles.days}>
        {weekDays(selectedDate).map((date) => {
          const selected = date === selectedDate
          const isToday = date === today
          const label = format(date, locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })

          return (
            <Pressable
              accessibilityLabel={
                isToday ? `${label}, ${t("diary.dateStrip.today")}` : label
              }
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={date}
              onPress={() => onSelectDate(date)}
              style={[
                styles.day,
                {
                  backgroundColor: selected
                    ? theme.colors.accent
                    : "transparent",
                  borderColor: isToday ? theme.colors.accent : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.weekday,
                  {
                    color: selected
                      ? theme.colors.onAccent
                      : theme.colors.textSecondary,
                  },
                ]}
              >
                {format(date, locale, { weekday: "short" })}
              </Text>
              <Text
                style={[
                  styles.dayNumber,
                  {
                    color: selected
                      ? theme.colors.onAccent
                      : theme.colors.textPrimary,
                  },
                ]}
              >
                {Number(date.slice(8))}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  top: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  month: { fontSize: 17, fontWeight: "700", textTransform: "capitalize" },
  days: { flexDirection: "row", gap: 4 },
  day: {
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    flex: 1,
    gap: 2,
    paddingVertical: 8,
  },
  weekday: { fontSize: 12 },
  dayNumber: { fontSize: 17, fontWeight: "700" },
})
