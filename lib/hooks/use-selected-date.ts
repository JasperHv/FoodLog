import { toLocalDateString } from "@lib/date/local-date"
import { resolveSelectedDate } from "@lib/diary/selected-date/selected-date"
import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { AppState } from "react-native"

const systemNow = () => new Date()

/**
 * The day the diary shows, and what "today" is. Both start at today. When the
 * app returns to the foreground or the screen is focused, "today" is checked
 * again (no timers): if the date changed and the user was on the old today they
 * move to the new one; a day they picked themselves stays.
 * @param now The clock, replaceable in tests.
 */
export function useSelectedDate(now: () => Date = systemNow) {
  const [state, setState] = useState(() => {
    const today = toLocalDateString(now())
    return { today, selectedDate: today }
  })

  const refreshToday = useCallback(() => {
    const currentToday = toLocalDateString(now())
    setState((prev) =>
      prev.today === currentToday
        ? prev
        : {
            today: currentToday,
            selectedDate: resolveSelectedDate({
              selectedDate: prev.selectedDate,
              previousToday: prev.today,
              currentToday,
            }),
          },
    )
  }, [now])

  useFocusEffect(refreshToday)

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active") refreshToday()
    })
    return () => subscription.remove()
  }, [refreshToday])

  const setSelectedDate = useCallback(
    (selectedDate: string) => setState((prev) => ({ ...prev, selectedDate })),
    [],
  )

  return {
    today: state.today,
    selectedDate: state.selectedDate,
    setSelectedDate,
  }
}
