import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Button } from "@components/ui/buttons/Button"
import { useRouter } from "expo-router"

export default function Home() {
  const { t } = useTranslation()
  const { navigate } = useRouter()
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t("title")}</Text>

      <View style={{ marginTop: 20 }}>
        <Button onPress={() => navigate("/auth/login")}>
          {t("auth.actions.login")}
        </Button>
        <Button onPress={() => navigate("/auth/register")}>
          {t("auth.actions.register")}
        </Button>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
})
