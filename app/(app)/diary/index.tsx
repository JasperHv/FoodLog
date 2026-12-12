import { OffPlayground } from "@components/dev/OffPlayground"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Home() {
  const { t } = useTranslation()
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t("diary.title")}</Text>
      <Text style={styles.subtitle}>{t("diary.description")}</Text>
      {__DEV__ && <OffPlayground />}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#888", marginTop: 4 },
})
