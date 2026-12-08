import { BackButton } from "@components/ui/buttons/BackButton"
import { LoginForm } from "@components/_auth/LoginForm"
import { Button } from "@components/ui/buttons/Button"
import { router } from "expo-router"
import { useTranslation } from "react-i18next"
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Login() {
  const { t } = useTranslation()

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton />

          <Text style={styles.title}>{t("auth.login.title")}</Text>
          <Text style={styles.subtitle}>{t("auth.login.description")}</Text>

          <LoginForm onSubmit={() => {}} />

          <Button
            onPress={() => router.push("/auth/register")}
            type="ghost"
            variant="secondary"
          >
            {t("auth.actions.register")}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { gap: 24, padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { color: "#888", fontSize: 16, marginTop: -20 },
})
