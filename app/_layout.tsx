import { SessionProvider, useSession } from "@lib/auth/SessionProvider"
import { ProfileProvider } from "@lib/profile/ProfileProvider"
import { HealthProvider } from "@lib/open-food-facts/HealthProvider"
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { useEffect } from "react"
import { useColorScheme } from "react-native"
import "../lib/i18n"
import { useTrackScreenView } from "@lib/analytics/use-track-screen-view"

// Keep the native splash screen up until we know whether a session exists.
// Must run at module level, before the first render.
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const colorScheme = useColorScheme()
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <SessionProvider>
        <ProfileProvider>
          <HealthProvider>
            <RootNavigator />
          </HealthProvider>
        </ProfileProvider>
      </SessionProvider>
    </ThemeProvider>
  )
}

// Lives inside SessionProvider, so it is allowed to call useSession().
function RootNavigator() {
  const { session, isLoading } = useSession()
  useTrackScreenView()

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hide()
    }
  }, [isLoading])

  // Still restoring the session from storage: render nothing, the splash
  // screen covers the gap. This is what prevents the login-screen flash.
  if (isLoading) {
    return null
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="auth" />
      </Stack.Protected>
    </Stack>
  )
}
