import { Button } from "@components/ui/buttons/Button"
import { TextInput } from "@components/ui/text-input/TextInput"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { StyleSheet, TextInputInstance, View } from "react-native"

export type RegisterValues = {
  confirmPassword: string
  email: string
  password: string
}

type RegisterFormProps = {
  onSubmit: (values: RegisterValues) => void
  status?: "loading" | "idle"
}

export const RegisterForm = ({
  onSubmit,
  status = "idle",
}: RegisterFormProps) => {
  const { t } = useTranslation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const passwordRef = useRef<TextInputInstance>(null)
  const confirmPasswordRef = useRef<TextInputInstance>(null)

  const inputStatus = status === "loading" ? "disabled" : "idle"

  const submit = () => {
    onSubmit({ confirmPassword, email, password })
  }

  return (
    <View style={styles.container}>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label={t("auth.email")}
        onChangeText={setEmail}
        onSubmitEditing={() => passwordRef.current?.focus()}
        returnKeyType="next"
        status={inputStatus}
        submitBehavior="submit"
        textContentType="emailAddress"
        value={email}
      />
      <TextInput
        autoCapitalize="none"
        autoComplete="new-password"
        autoCorrect={false}
        label={t("auth.password")}
        onChangeText={setPassword}
        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
        ref={passwordRef}
        returnKeyType="next"
        secureTextEntry
        status={inputStatus}
        submitBehavior="submit"
        textContentType="newPassword"
        value={password}
      />
      <TextInput
        autoCapitalize="none"
        autoComplete="new-password"
        autoCorrect={false}
        label={t("auth.confirmPassword")}
        onChangeText={setConfirmPassword}
        onSubmitEditing={submit}
        ref={confirmPasswordRef}
        returnKeyType="go"
        secureTextEntry
        status={inputStatus}
        textContentType="newPassword"
        value={confirmPassword}
      />
      <Button onPress={submit} status={status} style={styles.submit}>
        {t("auth.actions.register")}
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  submit: { alignSelf: "stretch" },
})
