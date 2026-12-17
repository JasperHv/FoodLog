import { FoodDetailsContent } from "@components/food/FoodDetailsContent"
import { StatusScreen } from "@components/food/StatusScreen"
import { Button } from "@components/ui/buttons/Button"
import { findFood, type ResolvedFood } from "@lib/food/resolve-food/resolve-food"
import { useTheme } from "@lib/theme"
import { useLocalSearchParams } from "expo-router"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, Text } from "react-native"

type State =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error" }
  | { status: "ready"; food: ResolvedFood }

export default function FoodDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()

  // The key remounts the loader when the code changes (for example a link to
  // another food), so the previous food and its Add button never stay on screen.
  return <FoodDetailLoader key={code} code={code} />
}

function FoodDetailLoader({ code }: { code: string | undefined }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const [state, setState] = useState<State>({ status: "loading" })
  // Bumped by the retry button to run the effect (and so findFood) again.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!code) return

    let cancelled = false

    findFood(code)
      .then((food) => {
        if (cancelled) return
        setState(food ? { status: "ready", food } : { status: "notFound" })
      })
      .catch(() => {
        if (cancelled) return
        setState({ status: "error" })
      })

    return () => {
      cancelled = true
    }
  }, [code, reloadKey])

  const retry = () => {
    setState({ status: "loading" })
    setReloadKey((key) => key + 1)
  }

  if (!code || state.status === "notFound") {
    return (
      <StatusScreen>
        <Text style={{ color: theme.colors.textPrimary }}>
          {t("diary.details.notFound")}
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
          {t("diary.details.error")}
        </Text>
        <Button onPress={retry}>{t("common.retry")}</Button>
      </StatusScreen>
    )
  }

  return <FoodDetailsContent food={state.food} />
}
