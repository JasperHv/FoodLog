import { Button } from "@components/ui/buttons/Button"
import { TextInput } from "@components/ui/text-input/TextInput"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { StyleSheet, TextInputInstance, View } from "react-native"

export type LoginValues = {
  email: string
  password: string
}

type LoginFormProps = {
  onSubmit: (values: LoginValues) => void
  status?: "loading" | "idle"
}

export const LoginForm = ({ onSubmit, status = "idle" }: LoginFormProps) => {
  const { t } = useTranslation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const passwordRef = useRef<TextInputInstance>(null)

  const submit = () => {
    onSubmit({ email, password })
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
        status={status === "loading" ? "disabled" : "idle"}
        submitBehavior="submit"
        textContentType="emailAddress"
        value={email}
      />
      <TextInput
        autoCapitalize="none"
        autoComplete="current-password"
        autoCorrect={false}
        label={t("auth.password")}
        onChangeText={setPassword}
        onSubmitEditing={submit}
        ref={passwordRef}
        returnKeyType="go"
        secureTextEntry
        status={status === "loading" ? "disabled" : "idle"}
        textContentType="password"
        value={password}
      />
      <Button onPress={submit} status={status} style={styles.submit}>
        {t("auth.actions.login")}
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  submit: { alignSelf: "stretch" },
})
