import { BackButton } from "@components/ui/buttons/BackButton"
import { RegisterForm } from "@components/_auth/RegisterForm"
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

export default function Register() {
  const { t } = useTranslation()

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton />

          <Text style={styles.title}>{t("auth.register.title")}</Text>
          <Text style={styles.subtitle}>{t("auth.register.description")}</Text>

          <RegisterForm onSubmit={() => {}} />

          <Button
            onPress={() => router.replace("/auth/login")}
            type="ghost"
            variant="secondary"
          >
            {t("auth.actions.login")}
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
