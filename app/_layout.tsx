import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router"
import { useColorScheme } from "react-native"

import "../lib/i18n" // side-effect import: initialises i18next before any screen renders

export default function RootLayout() {
  const colorScheme = useColorScheme()
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="diary/index" />
        <Stack.Screen name="settings/index" />
      </Stack>
    </ThemeProvider>
  )
}
