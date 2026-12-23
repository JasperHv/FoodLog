import { Button } from "@components/ui/buttons/Button"
import { supabase } from "@lib/supabase/client"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Home() {
  const { t } = useTranslation()
  const theme = useTheme()

  async function handleSignOut() {
    try {
      await signOut()
    } catch (error) {
      console.error(error)
      Alert.alert(t("auth.logoutError"))
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {t("profile.title")}
      </Text>
      <Text style={styles.subtitle}>{t("profile.description")}</Text>
      <Button onPress={handleSignOut}>{t("auth.actions.logout")}</Button>
    </SafeAreaView>
  )
}

const signOut = async () => {
  const { error } = await supabase.auth.signOut({ scope: "local" })
  if (error) {
    throw new Error("[auth] Error signing out: " + error.message)
  } else {
    console.log("[auth] User signed out")
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#888", marginTop: 4 },
})
