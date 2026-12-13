import { Button } from "@components/ui/buttons/Button"
import { Stack, useRouter } from "expo-router"
import { useTranslation } from "react-i18next"

// Keeps the diary under the search modal when it is opened directly (a deep
// link), so the close button has somewhere to go back to.
export const unstable_settings = { anchor: "index" }

export default function DiaryLayout() {
  const { t } = useTranslation()
  const { back } = useRouter()
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="food-search"
        options={{
          headerShown: true,
          presentation: "fullScreenModal",
          title: t("diary.search.title"),
          headerLeft: () => (
            <Button
              accessibilityLabel={t("common.back")}
              icon="xmark"
              onPress={back}
              type="ghost"
            />
          ),
        }}
      />
      <Stack.Screen
        name="food-details"
        options={{
          headerShown: true,
          presentation: "fullScreenModal",
          title: t("diary.details.title"),
          headerLeft: () => (
            <Button
              accessibilityLabel={t("common.back")}
              icon="xmark"
              onPress={back}
              type="ghost"
            />
          ),
        }}
      />
    </Stack>
  )
}
