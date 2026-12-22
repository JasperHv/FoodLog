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
          // iOS 26 defaults to a translucent Liquid Glass header and lays the
          // content under it. Opaque makes both iOS versions inset the same.
          headerTransparent: false,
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
        name="custom-food"
        options={{
          headerShown: true,
          headerTransparent: false, // same as food-search: opaque on iOS 26
          presentation: "modal",
          title: t("customFood.title"),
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
          headerShown: false,
          // Slides up over the search, as iOS does by default; stated so
          // expo-router does not warn about a missing presentation.
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="edit-entry"
        options={{ headerShown: false, presentation: "modal" }}
      />
    </Stack>
  )
}
