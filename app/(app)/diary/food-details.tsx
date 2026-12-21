import { FoodDetailsContent } from "@components/food/FoodDetailsContent"
import { StatusScreen } from "@components/food/StatusScreen"
import { Button } from "@components/ui/buttons/Button"
import { toLocalDateString } from "@lib/date/local-date"
import {
  parseDateParam,
  parseMealSlotParam,
} from "@lib/diary/route-params/route-params"
import {
  parseFoodReference,
  type FoodReference,
} from "@lib/food/food-details-params/food-details-params"
import type { MealSlot } from "@lib/food/meal-slots/meal-slots"
import {
  findFood,
  type ResolvedFood,
} from "@lib/food/resolve-food/resolve-food"
import { useProfile } from "@lib/profile/ProfileProvider"
import { getFoodById } from "@lib/supabase/api"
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
  const params = useLocalSearchParams<{
    code?: string
    foodId?: string
    date?: string
    mealSlot?: string
  }>()
  // A URL can carry anything, so the day and the meal are checked. Without a
  // valid day the food is added to today.
  const date = parseDateParam(params.date) ?? toLocalDateString(new Date())
  const mealSlot = parseMealSlotParam(params.mealSlot)

  // A food comes by its product code (Open Food Facts, or a saved copy of it) or,
  // for a custom food that has no barcode, by its id.
  const foodReference = parseFoodReference({
    foodId: params.foodId,
    code: params.code,
  })

  // The key remounts the loader when the food changes (for example a link to
  // another food), so the previous food and its Add button never stay on screen.
  return (
    <FoodDetailLoader
      date={date}
      foodReference={foodReference}
      key={
        foodReference ? `${foodReference.kind}:${foodReference.value}` : "none"
      }
      mealSlot={mealSlot}
    />
  )
}

function FoodDetailLoader({
  foodReference,
  date,
  mealSlot,
}: {
  foodReference: FoodReference | undefined
  date: string
  mealSlot: MealSlot | undefined
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  // False until the profile has loaded, so numbers never flash for someone who
  // may not see them.
  const { showMacros } = useProfile()
  const [state, setState] = useState<State>({ status: "loading" })
  // Bumped by the retry button to run the effect (and so findFood) again.
  const [reloadKey, setReloadKey] = useState(0)

  const referenceKind = foodReference?.kind
  const referenceValue = foodReference?.value

  useEffect(() => {
    if (!referenceKind || !referenceValue) return

    let cancelled = false

    const load =
      referenceKind === "id"
        ? getFoodById(referenceValue)
        : findFood(referenceValue)
    load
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
  }, [referenceKind, referenceValue, reloadKey])

  const retry = () => {
    setState({ status: "loading" })
    setReloadKey((key) => key + 1)
  }

  if (!foodReference || state.status === "notFound") {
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

  return (
    <FoodDetailsContent
      date={date}
      food={state.food}
      initialMealSlot={mealSlot}
      showMacros={showMacros}
    />
  )
}
