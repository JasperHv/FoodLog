import { BackButton } from "@components/ui/buttons/BackButton"
import {
  RegisterForm,
  type RegisterValues,
} from "@components/_auth/RegisterForm"
import { Button } from "@components/ui/buttons/Button"
import { router, useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { supabase } from "@lib/supabase/supabase"

export default function Register() {
  const { t } = useTranslation()
  const { navigate } = useRouter()
  const [loading, setLoading] = useState(false)

  async function signUpWithEmail({ email, password }: RegisterValues) {
    setLoading(true)
    const {
      data: { session },
      error,
    } = await supabase.auth.signUp({
      email: email,
      password: password,
    })

    if (error) {
      Alert.alert(error.message)
      setLoading(false)
      return
    }
    if (!session) {
      Alert.alert(t("auth.register.checkInbox"))
      setLoading(false)
      return
    }
    setLoading(false)
  }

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

          <RegisterForm
            onSubmit={signUpWithEmail}
            status={loading ? "loading" : "idle"}
          />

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
