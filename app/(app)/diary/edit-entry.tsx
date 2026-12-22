import { FoodDetailsContent } from "@components/food/FoodDetailsContent"
import { StatusScreen } from "@components/food/StatusScreen"
import { Button } from "@components/ui/buttons/Button"
import { useProfile } from "@lib/profile/ProfileProvider"
import { getEntryWithFood, type EntryWithFood } from "@lib/supabase/api"
import { useTheme } from "@lib/theme"
import { useLocalSearchParams } from "expo-router"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, Text } from "react-native"

type State =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error" }
  | { status: "ready"; entryWithFood: EntryWithFood }

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()

  // The key remounts the loader when the id changes, so the previous entry and
  // its Save button never stay on screen.
  return <EditEntryLoader id={id} key={id} />
}

function EditEntryLoader({ id }: { id: string | undefined }) {
  const { t } = useTranslation()
  const theme = useTheme()
  // False until the profile has loaded, so numbers never flash for someone who
  // may not see them.
  const { showMacros } = useProfile()
  const [state, setState] = useState<State>({ status: "loading" })
  // Bumped by the retry button to run the effect (and so the load) again.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    getEntryWithFood(id)
      .then((entryWithFood) => {
        if (cancelled) return
        setState(
          entryWithFood
            ? { status: "ready", entryWithFood }
            : { status: "notFound" },
        )
      })
      .catch(() => {
        if (cancelled) return
        setState({ status: "error" })
      })
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const retry = () => {
    setState({ status: "loading" })
    setReloadKey((key) => key + 1)
  }

  if (!id || state.status === "notFound") {
    return (
      <StatusScreen>
        <Text style={{ color: theme.colors.textPrimary }}>
          {t("diary.details.entryGone")}
        </Text>
      </StatusScreen>
    )
  }

  if (state.status === "loading") {
    return (
      <StatusScreen>
        <ActivityIndicator />
      </StatusScreen>
    )
  }

  if (state.status === "error") {
    return (
      <StatusScreen>
        <Text style={{ color: theme.colors.textPrimary }}>
          {t("diary.details.entryLoadError")}
        </Text>
        <Button onPress={retry}>{t("common.retry")}</Button>
      </StatusScreen>
    )
  }

  const { entry, food } = state.entryWithFood
  return (
    <FoodDetailsContent
      date={entry.entry_date}
      editEntry={{
        id: entry.id,
        amount: entry.amount,
        meal_slot: entry.meal_slot,
      }}
      food={food}
      showMacros={showMacros}
    />
  )
}
