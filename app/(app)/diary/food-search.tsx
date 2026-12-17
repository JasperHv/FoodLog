import { FoodSearchCard } from "@components/food/FoodSearchCard"
import {
  InvalidSearchQueryError,
  searchProducts,
} from "@lib/open-food-facts/api"
import { searchHitToFood } from "@lib/open-food-facts/api/mapper/search"
import { useRecentFoods } from "@lib/hooks/use-recent-foods"
import type { FoodRowInput } from "@lib/open-food-facts/api/mapper/shared"
import { useTheme } from "@lib/theme"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; results: FoodRowInput[] }

export default function FoodSearchScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const [query, setQuery] = useState("")
  const [state, setState] = useState<State>({ status: "idle" })
  const { foods: recentFoods, isLoading: isLoadingRecents } = useRecentFoods()
  // Counts submitted searches; only the latest one may update the screen.
  const latestRequest = useRef(0)

  const search = async () => {
    const q = query.trim()
    if (!q) return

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

  const handlePress = (food: FoodRowInput) => {
    console.log("Selected food:", food.name)
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <TextInput
        autoFocus
        onChangeText={setQuery}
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

      {state.status === "idle" && isLoadingRecents && (
        <ActivityIndicator style={styles.centered} />
      )}

      {state.status === "idle" && recentFoods.length > 0 && (
        <FlatList
          contentContainerStyle={styles.list}
          data={recentFoods}
          keyExtractor={(food) => food.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <FoodSearchCard food={item} onPress={handlePress} />
          )}
        />
      )}

      {state.status === "loading" && (
        <ActivityIndicator style={styles.centered} />
      )}

      {state.status === "error" && (
        <Text
          style={[
            styles.centered,
            styles.message,
            { color: theme.colors.danger },
          ]}
        >
          {state.message}
        </Text>
      )}

      {state.status === "done" && state.results.length === 0 && (
        <Text
          style={[
            styles.centered,
            styles.message,
            { color: theme.colors.textSecondary },
          ]}
        >
          {t("diary.search.empty")}
        </Text>
      )}

      {state.status === "done" && state.results.length > 0 && (
        <FlatList
          contentContainerStyle={styles.list}
          data={state.results}
          keyExtractor={(_, i) => String(i)}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }: { item: FoodRowInput }) => (
            <FoodSearchCard food={item} onPress={handlePress} />
          )}
        />
      )}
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
