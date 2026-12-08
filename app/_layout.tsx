import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router"
import { NativeTabs } from "expo-router/native-tabs"
import { useTranslation } from "react-i18next"
import { useColorScheme } from "react-native"
import "../lib/i18n"

export default function RootLayout() {
  const { t } = useTranslation()
  const colorScheme = useColorScheme()
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <NativeTabs>
        <NativeTabs.Trigger name="diary">
          <NativeTabs.Trigger.Icon
            sf={{ default: "book", selected: "book.fill" }}
            md="menu_book"
          />
          <NativeTabs.Trigger.Label>
            {t("diary.title")}
          </NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="settings">
          <NativeTabs.Trigger.Icon
            sf={{ default: "gearshape", selected: "gearshape.fill" }}
            md="settings"
          />
          <NativeTabs.Trigger.Label>
            {t("profile.title")}
          </NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    </ThemeProvider>
  )
}
