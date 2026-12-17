import { Button } from "@components/ui/buttons/Button"
import type { SFSymbol } from "expo-symbols"
import { useNavigation, useRouter, type Href } from "expo-router"
import { useTranslation } from "react-i18next"
import { StyleSheet } from "react-native"

type Props = {
  /** SF Symbol shown in the button. Defaults to `arrow.left`. */
  icon?: SFSymbol
  /** Where to go when there is no screen to go back to (reload, deep link). Defaults to the prelogin screen. */
  fallbackHref?: Href
}

export const BackButton = ({
  icon = "arrow.left",
  fallbackHref = "/auth/prelogin",
}: Props) => {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const router = useRouter()

  const goBack = () => {
    // Opened directly (reload, deep link): there is no screen below this one.
    if (navigation.canGoBack()) {
      router.back()
    } else {
      router.replace(fallbackHref)
    }
  }

  return (
    <Button
      accessibilityLabel={t("common.back")}
      icon={icon}
      onPress={goBack}
      style={styles.button}
      type="ghost"
    />
  )
}

const styles = StyleSheet.create({
  button: { alignSelf: "flex-start" },
})
