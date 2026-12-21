import { CreateCustomFoodRow } from "@components/food/CreateCustomFoodRow"
import { FoodSearchCard } from "@components/food/FoodSearchCard"
import { toFoodDetailsParams } from "@lib/food/food-details-params/food-details-params"
import { addMatchingCustomFoods } from "@lib/food/recent-foods/helpers/add-matching-custom-foods"
import { filterFoodsByText } from "@lib/food/recent-foods/helpers/filter-foods-by-text"
import { mergeRecentsWithResults } from "@lib/food/recent-foods/helpers/merge-recents-with-results"
import {
  InvalidSearchQueryError,
  searchProducts,
} from "@lib/open-food-facts/api"
import { searchHitToFood } from "@lib/open-food-facts/api/mapper/search"
import { useCustomFoods } from "@lib/hooks/use-custom-foods"
import { useRecentFoods } from "@lib/hooks/use-recent-foods"
import { useProfile } from "@lib/profile/ProfileProvider"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useTheme } from "@lib/theme"
import { type ReactElement, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import {
  parseDateParam,
  parseMealSlotParam,
} from "@lib/diary/route-params/route-params"
import { useLocalSearchParams, useRouter } from "expo-router"

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; results: FoodRowInput[] }

export default function FoodSearchScreen() {
  const { t } = useTranslation()
  const { navigate } = useRouter()
  const params = useLocalSearchParams<{ date?: string; mealSlot?: string }>()
  // The day and meal the diary asked for; passed on to the details screen.
  const date = parseDateParam(params.date)
  const mealSlot = parseMealSlotParam(params.mealSlot)
  const theme = useTheme()
  const [query, setQuery] = useState("")
  const [state, setState] = useState<State>({ status: "idle" })
  const { foods: recentFoods, isLoading: isLoadingRecents } = useRecentFoods()
  // Every custom food (the catalogue is shared), so a food that was made but not
  // logged yet, or made by the coach, can be found. Loaded once, filtered locally.
  const { foods: customFoods } = useCustomFoods()
  // False until the profile has loaded, so numbers never flash for someone who
  // may not see them.
  const { showMacros } = useProfile()
  // The recents narrowed down by what is typed. Local only: Open Food Facts is
  // searched on submit, never while typing.
  const matchingRecents = filterFoodsByText(recentFoods, query)
  // One list: the matching recents first, then the custom foods that match the
  // typed text, then the Open Food Facts results once a search has been
  // submitted (without the foods that are already in the list).
  const items = mergeRecentsWithResults(
    addMatchingCustomFoods(matchingRecents, customFoods, query),
    state.status === "done" ? state.results : [],
  )
  // Counts submitted searches; only the latest one may update the screen.
  const latestRequest = useRef(0)

  const search = async () => {
    const q = query.trim()
    if (!q) return
    // OFF allows 10 searches a minute: a double tap on return must not spend two.
    if (state.status === "loading") return

    const requestId = ++latestRequest.current
    setState({ status: "loading" })

    try {
      const { hits } = await searchProducts(q)
      // Discard if a newer search has started (even for the same text).
      if (requestId !== latestRequest.current) return
      setState({
        status: "done",
        results: hits.flatMap((h) => {
          const food = searchHitToFood(h)
          return food ? [food] : []
        }),
      })
    } catch (error) {
      if (requestId !== latestRequest.current) return
      setState({
        status: "error",
        message:
          error instanceof InvalidSearchQueryError
            ? t("diary.search.queryError")
            : t("diary.search.error"),
      })
    }
  }

  // Any edit drops the search results and goes back to the recents. Bumping the
  // counter also discards a response that is still on its way, so it cannot
  // land on top of the recents afterwards.
  const handleChangeText = (text: string) => {
    setQuery(text)
    latestRequest.current++
    setState((current) =>
      current.status === "idle" ? current : { status: "idle" },
    )
  }

  const handlePress = (food: FoodRowInput) => {
    // By barcode, or for a custom food (no barcode) by its id.
    const target = toFoodDetailsParams(food)
    if (!target) return
    navigate({
      pathname: "/(app)/diary/food-details",
      params: {
        ...target,
        ...(date && { date }),
        ...(mealSlot && { mealSlot }),
      },
    })
  }

  // The way out when nothing matches: make the food by hand, with the typed text
  // as its name. Always shown, because "no good match" cannot be told from a
  // search that returns something unrelated.
  const handleCreate = () =>
    navigate({
      pathname: "/(app)/diary/custom-food",
      params: {
        ...(query.trim() && { name: query.trim() }),
        ...(date && { date }),
        ...(mealSlot && { mealSlot }),
      },
    })

  // Below the list: a spinner, the error, or a message when the list is empty.
  // An error shows even above recents, so a failed search is never silent.
  const message = (text: string, color: string) => (
    <Text style={[styles.centered, styles.message, { color }]}>{text}</Text>
  )
  let footer: ReactElement | undefined
  if (
    state.status === "loading" ||
    (state.status === "idle" && isLoadingRecents)
  ) {
    footer = <ActivityIndicator style={styles.centered} />
  } else if (state.status === "error") {
    footer = message(state.message, theme.colors.danger)
  } else if (items.length === 0 && state.status === "done") {
    footer = message(t("diary.search.empty"), theme.colors.textSecondary)
  } else if (items.length === 0 && query.trim() !== "") {
    footer = message(
      t("diary.search.noRecentMatch"),
      theme.colors.textSecondary,
    )
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <TextInput
        autoFocus
        onChangeText={handleChangeText}
        onSubmitEditing={search}
        placeholder={t("diary.search.placeholder")}
        placeholderTextColor={theme.colors.textSecondary}
        returnKeyType="search"
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            color: theme.colors.textPrimary,
          },
        ]}
        value={query}
      />

      <CreateCustomFoodRow
        label={
          query.trim()
            ? t("customFood.createNamed", { name: query.trim() })
            : t("customFood.create")
        }
        onPress={handleCreate}
      />

      <FlatList
        contentContainerStyle={styles.list}
        data={items}
        keyExtractor={(item) => item.key}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={footer}
        renderItem={({ item }) => (
          <FoodSearchCard
            food={item.food}
            onPress={handlePress}
            showMacros={showMacros}
          />
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  list: { gap: 8, paddingHorizontal: 16, paddingBottom: 24 },
  centered: { marginTop: 32, textAlign: "center" },
  message: { fontSize: 15 },
})
