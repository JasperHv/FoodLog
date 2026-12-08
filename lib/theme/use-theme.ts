import { darkTheme, lightTheme, Theme } from "@config/theme"
import { useColorScheme } from "react-native"

export const useTheme = (): Theme => {
  const scheme = useColorScheme()

  return scheme === "dark" ? darkTheme : lightTheme
}
