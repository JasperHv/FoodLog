import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"

export default function DiaryLayout() {
  const { t } = useTranslation()
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="food-search"
        options={{
          headerShown: true,
          presentation: "modal",
          title: t("diary.search.title"),
        }}
      />
    </Stack>
  )
}
