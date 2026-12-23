import { Button } from "@components/ui/buttons/Button"
import { supabase } from "@lib/supabase/client"
import Constants from "expo-constants"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// From the loaded update's app.json, so it follows each release.
const appVersion = Constants.expoConfig?.version ?? "unknown"

export default function Home() {
  const { t } = useTranslation()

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
      <Text style={styles.title}>{t("profile.title")}</Text>
      <Text style={styles.subtitle}>{t("profile.description")}</Text>
      <Button onPress={handleSignOut}>{t("auth.actions.logout")}</Button>
      <Text style={styles.version}>
        {t("profile.version", { version: appVersion })}
      </Text>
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
  version: { fontSize: 13, color: "#888", marginTop: 16 },
})
