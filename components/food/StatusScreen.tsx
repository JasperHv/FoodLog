import { BackButton } from "@components/ui/buttons/BackButton"
import { useTheme } from "@lib/theme"
import { type ReactNode } from "react"
import { StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

/**
 * Shell of the loading, not found and error screens: a back button (falls back
 * to the diary) above centred content.
 * @param props.children What to show in the middle, such as a message or a spinner.
 */
export function StatusScreen({ children }: { children: ReactNode }) {
  const theme = useTheme()

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <BackButton icon="chevron.left" fallbackHref="/(app)/diary" />
      <View style={styles.centered}>{children}</View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  container: { flex: 1, padding: 16 },
})
