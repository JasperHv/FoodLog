import { Button } from "@components/ui/buttons/Button"
import { useNavigation, useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import { StyleSheet } from "react-native"

export const BackButton = () => {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const router = useRouter()

  const goBack = () => {
    // Opened directly (reload, deep link): there is no screen below this one.
    if (navigation.canGoBack()) {
      router.back()
    } else {
      router.replace("/auth/preloging")
    }
  }

  return (
    <Button
      accessibilityLabel={t("common.back")}
      icon="arrow.left"
      onPress={goBack}
      style={styles.button}
      type="ghost"
    />
  )
}

const styles = StyleSheet.create({
  button: { alignSelf: "flex-start" },
})
